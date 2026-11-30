import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/listing_card.dart';
import '../../../models/listing.dart';

// The home this conversation is about, pinned under the header
class PinnedListingCard extends StatelessWidget {
  final Listing listing;
  final VoidCallback onView;

  const PinnedListingCard({super.key, required this.listing, required this.onView});

  @override
  Widget build(BuildContext context) {
    final cover = listing.coverUrl;
    return Container(
      margin: const EdgeInsets.fromLTRB(20, 0, 20, 8),
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(14), border: Border.all(color: AppColors.line)),
      child: Row(
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(10),
            child: SizedBox(
              width: 48,
              height: 48,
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
                Text('${formatMoney(listing.rent)}/mo · Total ${formatMoney(listing.cost.monthly)}', style: AppText.caption),
              ],
            ),
          ),
          TextButton(onPressed: onView, style: TextButton.styleFrom(minimumSize: const Size(44, 44)), child: const Text('View')),
        ],
      ),
    );
  }
}
