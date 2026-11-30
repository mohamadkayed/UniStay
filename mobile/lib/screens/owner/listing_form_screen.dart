import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/widgets/alert_box.dart';
import '../../core/widgets/error_retry.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/skeleton_cards.dart';
import '../../core/widgets/secondary_button.dart';
import '../../models/listing.dart';
import '../../services/listing_service.dart';
import '../../services/owner_service.dart';
import 'form/draft_checks.dart';
import 'form/form_header.dart';
import 'form/listing_draft.dart';
import 'form/step_costs.dart';
import 'form/step_details.dart';
import 'form/step_location.dart';
import 'form/step_photos.dart';
import 'form/step_room.dart';
import 'form/step_rules.dart';

// M21. Create or edit a listing in 7 steps. Every "Next" saves the listing as it is (a draft).
class ListingFormScreen extends StatefulWidget {
  final String? listingId; // null = a new listing
  final int startStep; // 0-based. The preview sends the owner to the step to fix.

  const ListingFormScreen({super.key, this.listingId, this.startStep = 0});

  @override
  State<ListingFormScreen> createState() => _ListingFormScreenState();
}

class _ListingFormScreenState extends State<ListingFormScreen> {
  static const _stepNames = ['Property details', 'Rent & costs', 'Room & amenities', 'House rules', 'Photos', 'Location', 'Preview'];

  final OwnerService _service = OwnerService();
  final ListingDraft _draft = ListingDraft();
  late final PageController _pageController = PageController(initialPage: widget.startStep);
  late int _step = widget.startStep;
  String? _listingId;
  Listing? _original;
  List<Map<String, dynamic>> _universities = [];
  Map<String, String> _errors = {};
  String? _errorMessage;
  DateTime? _savedAt;
  bool _isLoading = true;
  bool _isSaving = false;
  String? _loadError;

  @override
  void initState() {
    super.initState();
    _listingId = widget.listingId;
    _load();
  }

  @override
  void dispose() {
    _pageController.dispose();
    _draft.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _isLoading = true;
      _loadError = null;
    });
    try {
      _universities = await ListingService().getUniversities();
      if (_listingId != null) {
        _original = await _service.getMyListing(_listingId!);
        _draft.fillFrom(_original!);
      }
    } on ApiException catch (error) {
      _loadError = error.message;
    }
    if (mounted) setState(() => _isLoading = false);
  }

  String get _savedText {
    final saved = _savedAt;
    if (saved == null) return _listingId == null ? 'Not saved yet' : 'Saved earlier';
    final minutes = DateTime.now().difference(saved).inMinutes;
    return minutes < 1 ? 'Draft saved just now' : 'Draft saved $minutes min ago';
  }

  // Creates the listing the first time, then updates it. Returns false when it failed.
  Future<bool> _save() async {
    setState(() {
      _isSaving = true;
      _errorMessage = null;
    });
    try {
      final body = _draft.toBody();
      final listing = _listingId == null ? await _service.create(body) : await _service.update(_listingId!, body);
      _listingId = listing.id;
      _draft.photoUrls = listing.photoUrls;
      _savedAt = DateTime.now();
      if (mounted) setState(() => _isSaving = false);
      return true;
    } on ApiException catch (error) {
      if (mounted) {
        setState(() {
          _errorMessage = error.message;
          _errors = {..._errors, ...error.fieldErrors};
          _isSaving = false;
        });
      }
      return false;
    }
  }

  // The top "Save" button. A brand new listing needs a title first.
  Future<void> _saveDraft() async {
    if (_listingId == null && _draft.title.text.trim().length < 5) {
      setState(() => _errors = {'title': 'Write a title of 5 or more characters to save a draft'});
      _pageController.jumpToPage(0);
      return;
    }
    if (await _save() && mounted) ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Draft saved.')));
  }

  Future<void> _next() async {
    final errors = _draft.checkStep(_step);
    setState(() {
      _errors = errors;
      _errorMessage = null;
    });
    if (errors.isNotEmpty || !await _save() || !mounted) return;

    if (_step == 5) {
      await context.push('/owner/listing/$_listingId/preview');
      return;
    }
    _goTo(_step + 1);
  }

  void _goTo(int step) {
    setState(() {
      _step = step;
      _errors = {};
    });
    _pageController.animateToPage(step, duration: const Duration(milliseconds: 250), curve: Curves.easeOut);
  }

  void _refresh() => setState(() {});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(child: _buildBody()),
    );
  }

  Widget _buildBody() {
    if (_isLoading) return const SkeletonList(count: 4, padding: EdgeInsets.all(20));
    if (_loadError != null) return ErrorRetry(message: _loadError!, onRetry: _load);

    return Column(
      children: [
        FormHeader(
          isEditing: widget.listingId != null,
          savedText: _savedText,
          isSaving: _isSaving,
          step: _step,
          stepNames: _stepNames,
          onClose: () => context.pop(),
          onSave: _saveDraft,
        ),
        Expanded(
          child: PageView(
            controller: _pageController,
            physics: const NeverScrollableScrollPhysics(), // only the buttons change the step
            children: [
              _page(StepDetails(draft: _draft, errors: _errors, universities: _universities, onChanged: _refresh)),
              _page(StepCosts(draft: _draft, errors: _errors, onChanged: _refresh)),
              _page(StepRoom(draft: _draft, errors: _errors, onChanged: _refresh)),
              _page(StepRules(draft: _draft, onChanged: _refresh)),
              _page(_listingId == null
                  ? Text('Save the first steps before adding photos.', style: AppText.body)
                  : StepPhotos(
                      listingId: _listingId!,
                      photoUrls: _draft.photoUrls,
                      proofName: _draft.proofName,
                      errors: _errors,
                      onPhotosChanged: (urls) => setState(() => _draft.photoUrls = urls),
                      onProofChanged: (name) => setState(() => _draft.proofName = name),
                    )),
              _page(StepLocation(draft: _draft, errors: _errors, onChanged: _refresh)),
            ],
          ),
        ),
        _buildBottomBar(),
      ],
    );
  }

  Widget _page(Widget child) {
    final feedback = _original?.status == 'rejected' ? _original?.adminFeedback : null;
    return SingleChildScrollView(
      keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
      padding: const EdgeInsets.fromLTRB(20, 16, 20, 24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (feedback != null) ...[_FeedbackCard(text: feedback), const SizedBox(height: 16)],
          if (_original?.status == 'approved') ...[
            const AlertBox(message: 'This listing is live. Saving changes sends it back to admin review.', isError: false),
            const SizedBox(height: 16),
          ],
          if (_errorMessage != null) ...[AlertBox(message: _errorMessage!), const SizedBox(height: 16)],
          child,
        ],
      ),
    );
  }

  Widget _buildBottomBar() {
    return Container(
      padding: const EdgeInsets.fromLTRB(20, 12, 20, 12),
      decoration: const BoxDecoration(color: AppColors.white, border: Border(top: BorderSide(color: AppColors.line))),
      child: Row(
        children: [
          SizedBox(width: 110, child: SecondaryButton(text: 'Back', onPressed: _step == 0 ? () => context.pop() : () => _goTo(_step - 1))),
          const SizedBox(width: 12),
          Expanded(child: PrimaryButton(text: _step == 5 ? 'Preview' : 'Next step', isLoading: _isSaving, onPressed: _next)),
        ],
      ),
    );
  }
}

// The admin's reason, at the top of a rejected listing
class _FeedbackCard extends StatelessWidget {
  final String text;
  const _FeedbackCard({required this.text});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(color: AppColors.redBg, borderRadius: BorderRadius.circular(12)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('ADMIN FEEDBACK', style: AppText.label.copyWith(color: AppColors.redText)),
          const SizedBox(height: 4),
          Text(text, style: AppText.body.copyWith(color: AppColors.redText)),
        ],
      ),
    );
  }
}
