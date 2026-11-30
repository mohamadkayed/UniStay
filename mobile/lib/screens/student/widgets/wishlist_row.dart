import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/listing_card.dart';
import '../../../core/widgets/status_pill.dart';
import '../../../models/listing.dart';

// A saved home: 96px photo, name, walk label, price + total, status, and the filled heart
class WishlistRow extends StatelessWidget {
  final Listing listing;
  final String? campusName;
  final VoidCallback onTap;
  final VoidCallback onRemove;

  const WishlistRow({super.key, required this.listing, required this.campusName, required this.onTap, required this.onRemove});

  @override
  Widget build(BuildContext context) {
    final cover = listing.coverUrl;
    final walk = walkMinutesText(listing);
    final label = walk == null ? listing.city : [?campusName, walk].join(' · ');

    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(10),
        decoration: BoxDecoration(
          color: AppColors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppColors.line),
        ),
        child: Row(
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(14),
              child: SizedBox(
                width: 96,
                height: 96,
                child: cover == null
                    ? Container(color: AppColors.soft, child: const Icon(Icons.apartment, color: AppColors.inactive))
                    : CachedNetworkImage(imageUrl: cover, fit: BoxFit.cover, errorWidget: (context, url, error) => Container(color: AppColors.soft)),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(listing.title, style: AppText.body.copyWith(fontWeight: FontWeight.w600), maxLines: 1, overflow: TextOverflow.ellipsis),
                  const SizedBox(height: 2),
                  Text(label, style: AppText.caption),
                  const SizedBox(height: 4),
                  Text('${formatMoney(listing.rent)} · total ${formatMoney(listing.cost.monthly)}', style: AppText.caption.copyWith(color: AppColors.ink)),
                  const SizedBox(height: 6),
                  listing.isAvailable ? const StatusPill(text: 'Available', tone: PillTone.green) : const StatusPill(text: 'Not available'),
                ],
              ),
            ),
            Semantics(
              button: true,
              label: 'Remove from saved',
              child: InkWell(
                onTap: onRemove,
                customBorder: const CircleBorder(),
                child: const SizedBox(width: 44, height: 44, child: Icon(Icons.favorite, color: AppColors.redText)),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
