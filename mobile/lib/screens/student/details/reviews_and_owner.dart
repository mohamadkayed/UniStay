import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../../core/utils/text_helpers.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/app_card.dart';
import '../../../core/widgets/section_label.dart';
import '../../../models/listing.dart';
import '../../../models/review.dart';

// Average + count, and the latest review
class ReviewsSection extends StatelessWidget {
  final Listing listing;
  final Review? latest;
  final VoidCallback onSeeAll;

  const ReviewsSection({super.key, required this.listing, required this.latest, required this.onSeeAll});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const SectionLabel('Reviews'),
            if (latest != null) TextButton(onPressed: onSeeAll, child: const Text('See all')),
          ],
        ),
        if (latest == null)
          Text('No reviews yet.', style: AppText.body.copyWith(color: AppColors.muted))
        else ...[
          Row(
            children: [
              const Icon(Icons.star, size: 20, color: AppColors.ink),
              const SizedBox(width: 4),
              Text(listing.ratingAvg.toStringAsFixed(1), style: AppText.heading),
              Text('  (${listing.ratingCount} reviews)', style: AppText.caption),
            ],
          ),
          const SizedBox(height: 10),
          AppCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    CircleAvatar(
                      radius: 18,
                      backgroundColor: AppColors.soft,
                      child: Text(initialsOf(latest!.studentName), style: AppText.caption.copyWith(color: AppColors.ink)),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(latest!.studentName, style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
                          Text(DateFormat.yMMM().format(latest!.createdAt), style: AppText.small),
                        ],
                      ),
                    ),
                    for (var star = 1; star <= 5; star++)
                      Icon(star <= latest!.overall ? Icons.star : Icons.star_border, size: 15, color: AppColors.ink),
                  ],
                ),
                const SizedBox(height: 10),
                Text('"${latest!.comment}"', style: AppText.body),
              ],
            ),
          ),
        ],
      ],
    );
  }
}

// The owner: black avatar with initials, a green check if verified
class OwnerCard extends StatelessWidget {
  final Listing listing;
  const OwnerCard({super.key, required this.listing});

  @override
  Widget build(BuildContext context) {
    final since = listing.ownerSince == null ? '' : ' · on UniStay since ${listing.ownerSince!.year}';
    return AppCard(
      child: Row(
        children: [
          Stack(
            clipBehavior: Clip.none,
            children: [
              CircleAvatar(
                radius: 24,
                backgroundColor: AppColors.ink,
                child: Text(initialsOf(listing.ownerName), style: AppText.body.copyWith(color: AppColors.white, fontWeight: FontWeight.w600)),
              ),
              if (listing.ownerVerified)
                Positioned(
                  right: -2,
                  bottom: -2,
                  child: Container(
                    width: 18,
                    height: 18,
                    decoration: BoxDecoration(
                      color: AppColors.greenText,
                      shape: BoxShape.circle,
                      border: Border.all(color: AppColors.white, width: 2),
                    ),
                    child: const Icon(Icons.check, size: 11, color: AppColors.white),
                  ),
                ),
            ],
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(listing.ownerName, style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
                Text('${listing.ownerVerified ? 'Verified owner' : 'Owner'}$since', style: AppText.caption),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
