import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import '../../../core/api/api_client.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/app_card.dart';
import '../../../core/widgets/empty_state.dart';
import '../../../core/widgets/error_retry.dart';
import '../../../core/widgets/skeleton_cards.dart';
import '../../../core/widgets/star_rating.dart';
import '../../../core/widgets/status_pill.dart';
import '../../../models/my_review.dart';
import '../../../services/review_service.dart';

// My reviews: what the student wrote (GET /users/me/reviews)
class MyReviewsScreen extends StatefulWidget {
  const MyReviewsScreen({super.key});

  @override
  State<MyReviewsScreen> createState() => _MyReviewsScreenState();
}

class _MyReviewsScreenState extends State<MyReviewsScreen> {
  final ReviewService _service = ReviewService();
  List<MyReview> _reviews = [];
  bool _isLoading = true;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });
    try {
      final reviews = await _service.getMine();
      if (mounted) setState(() => _reviews = reviews);
    } on ApiException catch (error) {
      if (mounted) setState(() => _errorMessage = error.message);
    }
    if (mounted) setState(() => _isLoading = false);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('My reviews')),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return const SkeletonList(count: 3, padding: EdgeInsets.all(20));
    }
    if (_errorMessage != null) return ErrorRetry(message: _errorMessage!, onRetry: _load);
    if (_reviews.isEmpty) {
      return EmptyState(
        icon: Icons.star_outline,
        title: 'No reviews yet',
        text: 'After an owner accepts your request, you can review the home from your notifications.',
        buttonText: 'Find a home',
        onButtonPressed: () => context.go('/student/search'),
      );
    }
    return RefreshIndicator(
      color: AppColors.ink,
      onRefresh: _load,
      child: ListView.separated(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(20),
        itemCount: _reviews.length,
        separatorBuilder: (context, index) => const SizedBox(height: 12),
        itemBuilder: (context, index) {
          final review = _reviews[index];
          return AppCard(
            onTap: () => context.push('/listing/${review.listingId}'),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(review.listingTitle, style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
                const SizedBox(height: 4),
                Row(
                  children: [
                    StarRating(value: review.overall, size: 16),
                    const SizedBox(width: 8),
                    Text(
                      [if (review.stayedIn.isNotEmpty) review.stayedIn, DateFormat('d MMM yyyy').format(review.createdAt.toLocal())].join(' · '),
                      style: AppText.caption,
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Text(review.comment, style: AppText.body),
                if (review.isHidden) ...[
                  const SizedBox(height: 8),
                  const StatusPill(text: 'Hidden by an admin', tone: PillTone.amber),
                ],
              ],
            ),
          );
        },
      ),
    );
  }
}
