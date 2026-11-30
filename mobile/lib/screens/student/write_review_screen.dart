import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/widgets/alert_box.dart';
import '../../core/widgets/app_dropdown.dart';
import '../../core/widgets/app_text_field.dart';
import '../../core/widgets/error_retry.dart';
import '../../core/widgets/loading_skeleton.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/section_label.dart';
import '../../core/widgets/star_rating.dart';
import '../../models/listing.dart';
import '../../services/listing_service.dart';
import '../../services/review_service.dart';
import 'review/category_ratings_card.dart';

// M16. A student reviews a home. The server only accepts it after the owner accepted the request.
class WriteReviewScreen extends StatefulWidget {
  final String listingId;

  const WriteReviewScreen({super.key, required this.listingId});

  @override
  State<WriteReviewScreen> createState() => _WriteReviewScreenState();
}

class _WriteReviewScreenState extends State<WriteReviewScreen> {
  final ListingService _listingService = ListingService();
  final ReviewService _reviewService = ReviewService();
  final TextEditingController _commentController = TextEditingController();
  Listing? _listing;
  bool _isLoading = true;
  bool _isSending = false;
  String? _loadError;
  String? _errorMessage;
  String? _overallError;
  String? _commentError;
  int _overall = 0;
  final Map<String, int> _ratings = {};
  String? _stayedIn;

  @override
  void initState() {
    super.initState();
    _loadListing();
  }

  @override
  void dispose() {
    _commentController.dispose();
    super.dispose();
  }

  // The last 6 semesters, newest first: "Fall 2026", "Summer 2026", "Spring 2026"...
  Map<String, String> get _semesters {
    final now = DateTime.now();
    final list = <String>[];
    for (var year = now.year; list.length < 6; year--) {
      for (final name in ['Fall', 'Summer', 'Spring']) {
        final startMonth = {'Spring': 1, 'Summer': 6, 'Fall': 9}[name]!;
        if (year == now.year && startMonth > now.month) continue;
        list.add('$name $year');
      }
    }
    return {for (final text in list.take(6)) text: text};
  }

  Future<void> _loadListing() async {
    setState(() {
      _isLoading = true;
      _loadError = null;
    });
    try {
      final listing = await _listingService.getById(widget.listingId);
      if (mounted) setState(() => _listing = listing);
    } on ApiException catch (error) {
      if (mounted) setState(() => _loadError = error.message);
    }
    if (mounted) setState(() => _isLoading = false);
  }

  Future<void> _submit() async {
    final comment = _commentController.text.trim();
    setState(() {
      _errorMessage = null;
      _overallError = _overall == 0 ? 'Choose an overall rating' : null;
      _commentError = comment.length < 20 ? 'Write at least 20 characters' : null;
    });
    if (_overall == 0 || comment.length < 20) return;

    setState(() => _isSending = true);
    try {
      await _reviewService.write(
        widget.listingId,
        rating: _overall,
        cleanliness: _ratings['cleanliness'],
        value: _ratings['value'],
        location: _ratings['location'],
        owner: _ratings['owner'],
        comment: comment,
        stayedIn: _stayedIn,
      );
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Thanks! Your review was sent.')));
      context.pop();
      return;
    } on ApiException catch (error) {
      if (mounted) setState(() => _errorMessage = error.message);
    }
    if (mounted) setState(() => _isSending = false);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Write a review')),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return ListView(padding: const EdgeInsets.all(20), children: const [
        LoadingSkeleton(height: 72, radius: 16),
        SizedBox(height: 20),
        LoadingSkeleton(height: 60, radius: 16),
        SizedBox(height: 20),
        LoadingSkeleton(height: 180, radius: 16),
      ]);
    }
    final listing = _listing;
    if (listing == null) return ErrorRetry(message: _loadError ?? 'Could not load this home.', onRetry: _loadListing);

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 32),
      children: [
        _MiniListing(listing: listing),
        const SizedBox(height: 24),
        const SectionLabel('Overall rating'),
        const SizedBox(height: 8),
        Row(
          children: [
            StarRating(value: _overall, size: 34, onChanged: (stars) => setState(() => _overall = stars)),
            const SizedBox(width: 12),
            Text(_overall.toStringAsFixed(1), style: AppText.heading),
          ],
        ),
        if (_overallError != null) Text(_overallError!, style: AppText.caption.copyWith(color: AppColors.redText)),
        const SizedBox(height: 16),
        CategoryRatingsCard(ratings: _ratings, onChanged: (key, stars) => setState(() => _ratings[key] = stars)),
        const SizedBox(height: 20),
        AppDropdown(
          label: 'When did you stay?',
          value: _stayedIn,
          items: _semesters,
          hint: 'Choose a semester',
          onChanged: (value) => setState(() => _stayedIn = value),
        ),
        const SizedBox(height: 16),
        AppTextField(
          label: 'Your review',
          controller: _commentController,
          hint: 'What was it like to live here?',
          maxLines: 5,
          errorText: _commentError,
        ),
        const SizedBox(height: 12),
        Text('Reviews are checked by a UniStay admin before they appear.', style: AppText.caption),
        const SizedBox(height: 20),
        if (_errorMessage != null) ...[AlertBox(message: _errorMessage!), const SizedBox(height: 12)],
        PrimaryButton(text: 'Submit review', isLoading: _isSending, onPressed: _submit),
      ],
    );
  }
}

class _MiniListing extends StatelessWidget {
  final Listing listing;
  const _MiniListing({required this.listing});

  @override
  Widget build(BuildContext context) {
    final cover = listing.coverUrl;
    return Container(
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.line)),
      child: Row(
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(12),
            child: SizedBox(
              width: 56,
              height: 56,
              child: cover == null
                  ? Container(color: AppColors.soft)
                  : CachedNetworkImage(imageUrl: cover, fit: BoxFit.cover, errorWidget: (context, url, error) => Container(color: AppColors.soft)),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(listing.title, style: AppText.body.copyWith(fontWeight: FontWeight.w600), maxLines: 1, overflow: TextOverflow.ellipsis),
                Text(listing.city, style: AppText.caption),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
