import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/listing_card.dart';
import '../../../core/widgets/status_pill.dart';
import '../../../models/listing.dart';

// Small 220px card for the horizontal "Recommended for you" list
class RecommendedCard extends StatelessWidget {
  final Listing listing;
  final VoidCallback onTap;
  final int? matchPercent; // null hides the "94% match" pill

  const RecommendedCard({super.key, required this.listing, required this.onTap, this.matchPercent});

  @override
  Widget build(BuildContext context) {
    final cover = listing.coverUrl;
    final walk = walkMinutesText(listing);

    return SizedBox(
      width: 220,
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          decoration: BoxDecoration(
            color: AppColors.white,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: AppColors.line),
          ),
          clipBehavior: Clip.antiAlias,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SizedBox(
                height: 120,
                width: double.infinity,
                child: Stack(
                  fit: StackFit.expand,
                  children: [
                    cover == null
                        ? Container(color: AppColors.soft, child: const Icon(Icons.apartment, color: AppColors.inactive))
                        : CachedNetworkImage(
                            imageUrl: cover,
                            fit: BoxFit.cover,
                            placeholder: (context, url) => Container(color: AppColors.soft),
                            errorWidget: (context, url, error) => Container(color: AppColors.soft),
                          ),
                    if (matchPercent != null)
                      Positioned(left: 10, top: 10, child: StatusPill(text: '$matchPercent% match', tone: PillTone.dark)),
                  ],
                ),
              ),
              Padding(
                padding: const EdgeInsets.all(12),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(listing.title, style: AppText.body.copyWith(fontWeight: FontWeight.w600), maxLines: 1, overflow: TextOverflow.ellipsis),
                    const SizedBox(height: 2),
                    Text(walk ?? listing.city, style: AppText.caption),
                    const SizedBox(height: 8),
                    Text(
                      '${formatMoney(listing.rent)} /mo · Total ${formatMoney(listing.cost.monthly)}',
                      style: AppText.caption.copyWith(color: AppColors.ink),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
