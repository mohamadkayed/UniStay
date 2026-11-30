import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import 'loading_skeleton.dart';

// A big card with a photo area and two text bars (like a ListingCard)
class PhotoCardSkeleton extends StatelessWidget {
  const PhotoCardSkeleton({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(20), border: Border.all(color: AppColors.line)),
      child: const Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          LoadingSkeleton(height: 170, radius: 14),
          SizedBox(height: 12),
          LoadingSkeleton(height: 14, width: 180),
          SizedBox(height: 8),
          LoadingSkeleton(height: 12, width: 120),
        ],
      ),
    );
  }
}

// A row card: a round or square picture on the left and three text bars (inquiries, notifications, saved homes)
class RowCardSkeleton extends StatelessWidget {
  final double pictureSize;
  final bool isRound;

  const RowCardSkeleton({super.key, this.pictureSize = 72, this.isRound = false});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.line)),
      child: Row(
        children: [
          LoadingSkeleton(height: pictureSize, width: pictureSize, radius: isRound ? pictureSize : 14),
          const SizedBox(width: 12),
          const Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                LoadingSkeleton(height: 14, width: 150),
                SizedBox(height: 8),
                LoadingSkeleton(height: 12),
                SizedBox(height: 8),
                LoadingSkeleton(height: 12, width: 90),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

// A few skeleton cards in a list, shown while a list screen loads
class SkeletonList extends StatelessWidget {
  final int count;
  final bool hasPhoto; // true: big photo cards. false: row cards.
  final bool isRound;
  final EdgeInsets padding;

  const SkeletonList({
    super.key,
    this.count = 3,
    this.hasPhoto = false,
    this.isRound = false,
    this.padding = const EdgeInsets.fromLTRB(20, 0, 20, 20),
  });

  @override
  Widget build(BuildContext context) {
    return ListView.separated(
      physics: const NeverScrollableScrollPhysics(),
      padding: padding,
      itemCount: count,
      separatorBuilder: (context, index) => const SizedBox(height: 12),
      itemBuilder: (context, index) => hasPhoto ? const PhotoCardSkeleton() : RowCardSkeleton(isRound: isRound),
    );
  }
}
