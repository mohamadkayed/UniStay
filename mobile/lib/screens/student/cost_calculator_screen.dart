import 'dart:async';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import 'package:share_plus/share_plus.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/widgets/alert_box.dart';
import '../../core/widgets/app_chip.dart';
import '../../core/widgets/error_retry.dart';
import '../../core/widgets/listing_card.dart';
import '../../core/widgets/loading_skeleton.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/secondary_button.dart';
import '../../core/widgets/section_label.dart';
import '../../models/cost_result.dart';
import '../../models/listing.dart';
import '../../providers/profile_provider.dart';
import '../../services/cost_service.dart';
import '../../services/listing_service.dart';
import '../../services/wishlist_service.dart';
import 'calculator/cost_input_row.dart';
import 'calculator/cost_summary_card.dart';
import 'widgets/choice_sheet.dart';

// M11. The student can change any cost. The server calculates the new totals (debounced 400 ms).
class CostCalculatorScreen extends StatefulWidget {
  final String listingId;
  const CostCalculatorScreen({super.key, required this.listingId});

  @override
  State<CostCalculatorScreen> createState() => _CostCalculatorScreenState();
}

class _CostCalculatorScreenState extends State<CostCalculatorScreen> {
  // Transport modes of the screen -> the keys of the server
  static const _modes = {'Walking': 'walk', 'Van': 'bus', 'Taxi': 'service'};

  final CostService _costService = CostService();
  final TextEditingController _rentController = TextEditingController();
  final TextEditingController _transportController = TextEditingController(text: '0');
  final List<TextEditingController> _extraControllers = [];
  Timer? _timer;

  Listing? _listing;
  CostResult? _result;
  bool _isLoading = true;
  String? _errorMessage;
  String? _actionMessage; // result of "Save estimate"
  bool _actionIsError = false;
  bool _isSaving = false;
  int _periodIndex = 0;
  String _mode = 'walk';
  bool _transportTyped = false; // true once the student typed the transport cost himself
  bool _spreadDeposit = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _timer?.cancel();
    _rentController.dispose();
    _transportController.dispose();
    for (final controller in _extraControllers) {
      controller.dispose();
    }
    super.dispose();
  }

  double _number(TextEditingController controller) => (double.tryParse(controller.text) ?? 0).clamp(0, 100000).toDouble();

  String _plain(double amount) => amount == amount.roundToDouble() ? amount.round().toString() : amount.toString();

  Future<void> _load() async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });
    try {
      await context.read<ProfileProvider>().load();
      final listing = await ListingService().getById(widget.listingId);
      _listing = listing;
      _rentController.text = _plain(listing.rent);
      _extraControllers
        ..clear()
        ..addAll(listing.cost.extras.map((item) => TextEditingController(text: _plain(item.amount))));
      _result = await _calculate();
      _transportController.text = _plain(_result!.transportCost);
    } on ApiException catch (error) {
      _errorMessage = error.message;
    }
    if (mounted) setState(() => _isLoading = false);
  }

  // The distance from the student's university (null if the dorm is not near it)
  double? get _distanceKm {
    final campusId = context.read<ProfileProvider>().universityId;
    final nearby = _listing!.nearbyCampuses.where((campus) => campus.campusId == campusId).firstOrNull;
    return nearby?.distanceKm;
  }

  List<Map<String, dynamic>> get _costs {
    final extras = _listing!.cost.extras;
    return [for (var index = 0; index < extras.length; index++) {'name': extras[index].name, 'amount': _number(_extraControllers[index])}];
  }

  Future<CostResult> _calculate() {
    return _costService.calculate(
      rent: _number(_rentController),
      costs: _costs,
      transportMode: _mode,
      distanceKm: _distanceKm,
      transportCost: _transportTyped ? _number(_transportController) : null,
      deposit: _spreadDeposit ? _listing!.deposit : null,
      leaseMonths: _spreadDeposit && _listing!.minLeaseMonths > 0 ? _listing!.minLeaseMonths : null,
    );
  }

  // Called after every change: waits 400 ms of quiet, then asks the server
  void _recalculateSoon() {
    _timer?.cancel();
    _timer = Timer(const Duration(milliseconds: 400), () async {
      try {
        final result = await _calculate();
        if (!mounted) return;
        setState(() {
          _result = result;
          _actionMessage = null;
          // When the server worked the transport out, show its number in the box
          if (!_transportTyped) _transportController.text = _plain(result.transportCost);
        });
      } on ApiException catch (error) {
        if (mounted) {
          setState(() {
            _actionMessage = error.message;
            _actionIsError = true;
          });
        }
      }
    });
  }

  Future<void> _save() async {
    setState(() {
      _isSaving = true;
      _actionMessage = null;
    });
    try {
      await _costService.saveEstimate(
        listingId: widget.listingId,
        rent: _number(_rentController),
        costs: _costs,
        transportMode: _mode,
        transportCost: _number(_transportController),
      );
      _actionMessage = 'Estimate saved.';
      _actionIsError = false;
    } on ApiException catch (error) {
      _actionMessage = error.message;
      _actionIsError = true;
    }
    if (mounted) setState(() => _isSaving = false);
  }

  void _share() {
    final result = _result!;
    SharePlus.instance.share(ShareParams(
      text: '${_listing!.title}: rent ${formatMoney(_number(_rentController))}, '
          'true cost ${formatMoney(result.monthly)}/month, ${formatMoney(result.semester)}/semester, '
          '${formatMoney(result.year)}/year. Calculated with UniStay.',
    ));
  }

  Future<void> _switchListing() async {
    List<Listing> saved = [];
    try {
      saved = await WishlistService().getSaved();
    } on ApiException {
      // Only the current home is offered
    }
    if (!mounted) return;
    final options = {_listing!.id: _listing!.title, for (final item in saved) item.id: item.title};
    final picked = await showChoiceSheet(context: context, title: 'Calculate for', options: options, selectedKey: _listing!.id);
    if (picked != null && picked != _listing!.id && mounted) context.pushReplacement('/cost-calculator/$picked');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('True Cost Calculator'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          tooltip: 'Back',
          onPressed: () => context.canPop() ? context.pop() : context.go('/student/home'),
        ),
      ),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return ListView(padding: const EdgeInsets.all(20), children: const [
        LoadingSkeleton(height: 64, radius: 16),
        SizedBox(height: 16),
        LoadingSkeleton(height: 300, radius: 20),
        SizedBox(height: 16),
        LoadingSkeleton(height: 200, radius: 16),
      ]);
    }
    if (_errorMessage != null) return ErrorRetry(message: _errorMessage!, onRetry: _load);

    final listing = _listing!;
    final result = _result!;
    final rent = _number(_rentController);
    final parts = [
      CostPart('Rent', rent),
      for (var index = 0; index < listing.cost.extras.length; index++) CostPart(listing.cost.extras[index].name, _number(_extraControllers[index])),
      CostPart('Transport', _number(_transportController)),
    ];

    return RefreshIndicator(
      color: AppColors.ink,
      onRefresh: _load,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
        children: [
          _buildSelector(listing),
          const SizedBox(height: 16),
          CostSummaryCard(result: result, parts: parts, periodIndex: _periodIndex, onPeriodChanged: (index) => setState(() => _periodIndex = index)),
          if (result.extraPercent > 0) ...[const SizedBox(height: 16), _buildWarning(result, rent)],
          const SizedBox(height: 24),
          const SectionLabel('Monthly costs'),
          const SizedBox(height: 6),
          CostInputRow(
            name: 'Rent',
            subText: 'Advertised price',
            icon: CostInputRow.iconFor('rent'),
            controller: _rentController,
            onChanged: (_) => _recalculateSoon(),
          ),
          for (var index = 0; index < listing.cost.extras.length; index++)
            CostInputRow(
              name: listing.cost.extras[index].name,
              subText: 'Per month',
              icon: CostInputRow.iconFor(listing.cost.extras[index].name),
              controller: _extraControllers[index],
              onChanged: (_) => _recalculateSoon(),
            ),
          CostInputRow(
            name: 'Transport to campus',
            subText: _distanceKm == null ? 'Choose your university in Profile' : '${_distanceKm!.toStringAsFixed(1)} km from your university',
            icon: CostInputRow.iconFor('transport'),
            controller: _transportController,
            onChanged: (_) {
              _transportTyped = true;
              _recalculateSoon();
            },
          ),
          Wrap(
            spacing: 8,
            children: [
              for (final mode in _modes.entries)
                AppChip(
                  text: mode.key,
                  isSelected: _mode == mode.value,
                  onTap: () {
                    setState(() {
                      _mode = mode.value;
                      _transportTyped = false; // the server works the cost out again
                    });
                    _recalculateSoon();
                  },
                ),
            ],
          ),
          const SizedBox(height: 16),
          _buildDepositToggle(listing, result),
          const SizedBox(height: 16),
          if (_actionMessage != null) ...[AlertBox(message: _actionMessage!, isError: _actionIsError), const SizedBox(height: 12)],
          PrimaryButton(text: 'Save estimate', isLoading: _isSaving, onPressed: _save),
          const SizedBox(height: 10),
          SecondaryButton(text: 'Share', icon: Icons.ios_share, onPressed: _share),
        ],
      ),
    );
  }

  Widget _buildSelector(Listing listing) {
    final cover = listing.coverUrl;
    return Material(
      color: AppColors.white,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16), side: const BorderSide(color: AppColors.line)),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: _switchListing,
        child: Padding(
          padding: const EdgeInsets.all(10),
          child: Row(
            children: [
              ClipRRect(
                borderRadius: BorderRadius.circular(10),
                child: SizedBox(
                  width: 44,
                  height: 44,
                  child: cover == null ? Container(color: AppColors.soft) : CachedNetworkImage(imageUrl: cover, fit: BoxFit.cover),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Calculating for', style: AppText.small),
                    Text(listing.title, style: AppText.body.copyWith(fontWeight: FontWeight.w600), maxLines: 1, overflow: TextOverflow.ellipsis),
                  ],
                ),
              ),
              const Icon(Icons.keyboard_arrow_down, color: AppColors.muted),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildWarning(CostResult result, double rent) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: AppColors.amberBg, borderRadius: BorderRadius.circular(16)),
      child: Row(
        children: [
          Text('+${result.extraPercent}%', style: AppText.title.copyWith(color: AppColors.amberText)),
          const SizedBox(width: 14),
          Expanded(
            child: Text(
              'The advertised rent is ${formatMoney(rent)}, but you\'ll really pay ${formatMoney(result.monthly)} a month.',
              style: AppText.caption.copyWith(color: AppColors.amberText),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildDepositToggle(Listing listing, CostResult result) {
    final canSpread = listing.deposit > 0 && listing.minLeaseMonths > 0;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SwitchListTile(
          contentPadding: EdgeInsets.zero,
          activeThumbColor: AppColors.white,
          activeTrackColor: AppColors.ink,
          title: Text('Spread deposit over lease', style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
          subtitle: Text(
            canSpread ? 'Deposit ${formatMoney(listing.deposit)} over ${listing.minLeaseMonths} months' : 'This home has no deposit or minimum lease.',
            style: AppText.caption,
          ),
          value: _spreadDeposit && canSpread,
          onChanged: canSpread
              ? (value) {
                  setState(() => _spreadDeposit = value);
                  _recalculateSoon();
                }
              : null,
        ),
        if (_spreadDeposit && canSpread)
          Text(
            'About ${formatMoney(result.depositPerMonth)} more per month: ${formatMoney(result.monthlyWithDeposit)} in total.',
            style: AppText.caption.copyWith(color: AppColors.ink),
          ),
      ],
    );
  }
}
