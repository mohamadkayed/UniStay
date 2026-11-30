import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/widgets/alert_box.dart';
import '../../core/widgets/app_checkbox.dart';
import '../../core/widgets/error_retry.dart';
import '../../core/widgets/loading_skeleton.dart';
import '../../core/widgets/primary_button.dart';
import '../../models/listing.dart';
import '../../services/owner_service.dart';
import 'form/draft_checks.dart';
import 'form/listing_draft.dart';
import 'widgets/dashed_frame.dart';
import 'widgets/readiness_card.dart';
import 'widgets/student_view_card.dart';

// M22. The last step: see the listing like a student, check it is complete, and submit it.
class ListingPreviewScreen extends StatefulWidget {
  final String listingId;

  const ListingPreviewScreen({super.key, required this.listingId});

  @override
  State<ListingPreviewScreen> createState() => _ListingPreviewScreenState();
}

class _ListingPreviewScreenState extends State<ListingPreviewScreen> {
  final OwnerService _service = OwnerService();
  Listing? _listing;
  List<ReadinessItem> _items = [];
  bool _isLoading = true;
  bool _isSubmitting = false;
  bool _isConfirmed = false;
  String? _loadError;
  String? _errorMessage;
  String? _checkboxError;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _isLoading = true;
      _loadError = null;
    });
    try {
      final listing = await _service.getMyListing(widget.listingId);
      if (mounted) {
        setState(() {
          _listing = listing;
          _items = _readinessOf(listing);
        });
      }
    } on ApiException catch (error) {
      if (mounted) setState(() => _loadError = error.message);
    }
    if (mounted) setState(() => _isLoading = false);
  }

  // The same checks as the form steps, on the saved listing
  List<ReadinessItem> _readinessOf(Listing listing) {
    final draft = ListingDraft()..fillFrom(listing);
    final fieldsErrors = draft.checkDetails().isNotEmpty ? 0 : (draft.checkRoom().isNotEmpty ? 2 : -1);
    final items = [
      ReadinessItem('All required fields filled', fieldsErrors == -1, fieldsErrors == -1 ? 0 : fieldsErrors),
      ReadinessItem(
        draft.checkPhotos().isEmpty ? '${listing.photoUrls.length} photos uploaded' : 'At least ${DraftChecks.minPhotos} photos needed (${listing.photoUrls.length} now)',
        draft.checkPhotos().isEmpty,
        4,
      ),
      ReadinessItem(draft.checkProof().isEmpty ? 'Proof of ownership uploaded' : 'Proof of ownership needed', draft.checkProof().isEmpty, 4),
      ReadinessItem('Extra costs listed', draft.checkCosts().isEmpty, 1),
      ReadinessItem('Location added', draft.checkLocation().isEmpty && listing.lat != null && listing.lng != null, 5),
    ];
    draft.dispose();
    return items;
  }

  Future<void> _fix(int step) async {
    await context.push('/owner/listing/${widget.listingId}/edit?step=$step');
    if (mounted) _load();
  }

  Future<void> _submit() async {
    setState(() {
      _errorMessage = null;
      _checkboxError = _isConfirmed ? null : 'Please confirm that the information is accurate';
    });
    if (!_isConfirmed) return;
    if (_items.any((item) => !item.isDone)) {
      setState(() => _errorMessage = 'Fix the red items first.');
      return;
    }

    setState(() => _isSubmitting = true);
    try {
      await _service.submitForReview(widget.listingId);
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Submitted for approval. We will notify you of the decision.')));
      context.go('/owner/listings');
      return;
    } on ApiException catch (error) {
      // The server lists every missing field in fieldErrors
      final details = error.fieldErrors.values.join('\n');
      if (mounted) setState(() => _errorMessage = details.isEmpty ? error.message : '${error.message}\n$details');
    }
    if (mounted) setState(() => _isSubmitting = false);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Preview')),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return ListView(padding: const EdgeInsets.all(20), children: const [
        LoadingSkeleton(height: 380, radius: 20),
        SizedBox(height: 16),
        LoadingSkeleton(height: 160, radius: 16),
      ]);
    }
    final listing = _listing;
    if (listing == null) return ErrorRetry(message: _loadError ?? 'Could not load this listing.', onRetry: _load);

    // Only a draft or a rejected listing can be sent. A pending or live one is just shown.
    final canSubmit = listing.status == 'draft' || listing.status == 'rejected';
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 4, 20, 32),
      children: [
        Text('Step 7 of 7 · what students will see', style: AppText.caption),
        const SizedBox(height: 20),
        DashedFrame(label: 'Student view', child: StudentViewCard(listing: listing)),
        const SizedBox(height: 20),
        if (canSubmit) ...[
          ReadinessCard(items: _items, onFix: _fix),
          const SizedBox(height: 16),
          AppCheckbox(
            value: _isConfirmed,
            onChanged: (value) => setState(() => _isConfirmed = value),
            errorText: _checkboxError,
            label: Text('I confirm the photos, price and costs are accurate.', style: AppText.body),
          ),
          const SizedBox(height: 16),
          if (_errorMessage != null) ...[AlertBox(message: _errorMessage!), const SizedBox(height: 12)],
          PrimaryButton(text: 'Submit for approval', isLoading: _isSubmitting, onPressed: _submit),
          const SizedBox(height: 12),
          Text("An admin reviews new listings, usually within 24 hours. We'll notify you of the decision.", style: AppText.caption, textAlign: TextAlign.center),
        ] else
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(color: AppColors.soft, borderRadius: BorderRadius.circular(12)),
            child: Text(
              listing.status == 'pending' ? 'This listing is waiting for admin review.' : 'This listing is live.',
              style: AppText.body,
            ),
          ),
      ],
    );
  }
}
