import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/widgets/app_chip.dart';
import '../../core/widgets/empty_state.dart';
import '../../core/widgets/error_retry.dart';
import '../../core/widgets/loading_skeleton.dart';
import '../../core/widgets/skeleton_cards.dart';
import '../../models/review.dart';
import '../../services/owner_service.dart';
import '../../services/review_service.dart';
import 'widgets/owner_review_card.dart';
import 'widgets/reviews_summary_card.dart';

// M24. The reviews on the owner's homes, and the owner's replies.
class OwnerReviewsScreen extends StatefulWidget {
  const OwnerReviewsScreen({super.key});

  @override
  State<OwnerReviewsScreen> createState() => _OwnerReviewsScreenState();
}

class _OwnerReviewsScreenState extends State<OwnerReviewsScreen> {
  final OwnerService _service = OwnerService();
  final ReviewService _reviewService = ReviewService();
  List<Review> _reviews = [];
  Map<String, int> _counts = {};
  Map<String, dynamic> _summary = {};
  List<({String id, String title})> _listings = [];
  String _filter = 'needs'; // 'needs', 'all' or the id of a home
  int _page = 1;
  int _totalPages = 1;
  bool _isLoading = true;
  bool _isLoadingMore = false;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _load();
  }

  bool get _isListingFilter => _filter != 'needs' && _filter != 'all';

  Future<OwnerReviewsPage> _fetch(int page) {
    return _service.getReviews(listingId: _isListingFilter ? _filter : null, needsReply: _filter == 'needs', page: page);
  }

  Future<void> _load({bool showSkeleton = true}) async {
    if (showSkeleton) setState(() => _isLoading = true);
    try {
      final result = await _fetch(1);
      if (!mounted) return;
      setState(() {
        _reviews = result.reviews;
        _page = 1;
        _totalPages = result.totalPages;
        _listings = result.listings;
        // The summary and the chip counts are for all homes, so a home filter does not change them
        if (!_isListingFilter) {
          _counts = result.counts;
          _summary = result.summary;
        }
        _errorMessage = null;
      });
    } on ApiException catch (error) {
      if (mounted) setState(() => _errorMessage = error.message);
    }
    if (mounted) setState(() => _isLoading = false);
  }

  Future<void> _loadMore() async {
    setState(() => _isLoadingMore = true);
    try {
      final result = await _fetch(_page + 1);
      if (mounted) {
        setState(() {
          _reviews = [..._reviews, ...result.reviews];
          _page = result.page;
          _totalPages = result.totalPages;
        });
      }
    } on ApiException catch (error) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(error.message)));
    }
    if (mounted) setState(() => _isLoadingMore = false);
  }

  // Returns an error text for the card, or null when the reply was saved
  Future<String?> _reply(Review review, String text) async {
    try {
      await _reviewService.reply(review.id, text);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Reply posted.')));
        _load(showSkeleton: false);
      }
      return null;
    } on ApiException catch (error) {
      return error.message;
    }
  }

  void _setFilter(String filter) {
    setState(() => _filter = filter);
    _load();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Reviews & replies')),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return const SkeletonList(count: 3, padding: EdgeInsets.all(20));
    }
    if (_errorMessage != null) return ErrorRetry(message: _errorMessage!, onRetry: _load);

    return RefreshIndicator(
      color: AppColors.ink,
      onRefresh: () => _load(showSkeleton: false),
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
        children: [
          ReviewsSummaryCard(summary: _summary),
          const SizedBox(height: 16),
          SizedBox(
            height: 44,
            child: ListView(
              scrollDirection: Axis.horizontal,
              children: [
                AppChip(text: 'Needs reply ${_counts['needsReply'] ?? 0}', isSelected: _filter == 'needs', onTap: () => _setFilter('needs')),
                const SizedBox(width: 8),
                AppChip(text: 'All ${_counts['all'] ?? 0}', isSelected: _filter == 'all', onTap: () => _setFilter('all')),
                for (final listing in _listings) ...[
                  const SizedBox(width: 8),
                  AppChip(text: listing.title, isSelected: _filter == listing.id, onTap: () => _setFilter(listing.id)),
                ],
              ],
            ),
          ),
          const SizedBox(height: 12),
          if (_reviews.isEmpty)
            SizedBox(
              height: 260,
              child: EmptyState(
                icon: Icons.star_outline,
                title: _filter == 'needs' ? 'All caught up' : 'No reviews yet',
                text: _filter == 'needs' ? 'Every review has your reply.' : 'Reviews from students will show up here.',
                buttonText: _filter == 'needs' ? 'Show all reviews' : 'View my listings',
                onButtonPressed: () => _filter == 'needs' ? _setFilter('all') : context.go('/owner/listings'),
              ),
            ),
          for (final review in _reviews) ...[
            OwnerReviewCard(key: ValueKey(review.id), review: review, onReply: (text) => _reply(review, text)),
            const SizedBox(height: 12),
          ],
          if (_page < _totalPages)
            Center(
              child: _isLoadingMore
                  ? const Padding(padding: EdgeInsets.all(12), child: LoadingSkeleton(height: 48, radius: 14))
                  : TextButton(onPressed: _loadMore, child: Text('Load more', style: AppText.body)),
            ),
        ],
      ),
    );
  }
}
