import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../models/listing.dart';
import '../theme/app_colors.dart';
import '../theme/app_text.dart';
import 'status_pill.dart';

// "$1,250" for a price
String formatMoney(double amount) => '\$${NumberFormat('#,##0').format(amount)}';

// "3 min walk": walking is about 5 km/h, so 12 minutes per km. Null when the server sent no distance.
String? walkMinutesText(Listing listing) {
  final km = listing.distanceKm;
  if (km == null) return null;
  return '${(km * 12).round()} min walk';
}

// A dorm in a list: photo (type pill + heart), walk label, rating, name, area, price and total
class ListingCard extends StatelessWidget {
  final Listing listing;
  final String? campusName; // "AUB": shown before the walk time
  final bool isSaved;
  final VoidCallback? onTap;
  final VoidCallback? onHeartTap; // null hides the heart (owners)

  const ListingCard({
    super.key,
    required this.listing,
    this.campusName,
    this.isSaved = false,
    this.onTap,
    this.onHeartTap,
  });

  @override
  Widget build(BuildContext context) {
    final walk = walkMinutesText(listing);
    final label = walk == null ? '' : [?campusName, walk].join(' · ');

    return GestureDetector(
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
            _buildPhoto(),
            Padding(
              padding: const EdgeInsets.fromLTRB(14, 12, 14, 14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      if (label.isNotEmpty) Expanded(child: Text(label.toUpperCase(), style: AppText.label)) else const Spacer(),
                      if (listing.ratingAvg > 0) ...[
                        const Icon(Icons.star, size: 14, color: AppColors.ink),
                        const SizedBox(width: 3),
                        Text(listing.ratingAvg.toStringAsFixed(1), style: AppText.caption.copyWith(color: AppColors.ink)),
                      ],
                    ],
                  ),
                  const SizedBox(height: 6),
                  Text(listing.title, style: AppText.heading, maxLines: 1, overflow: TextOverflow.ellipsis),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      const Icon(Icons.location_on_outlined, size: 15, color: AppColors.muted),
                      const SizedBox(width: 4),
                      Expanded(child: Text(listing.city, style: AppText.caption, maxLines: 1, overflow: TextOverflow.ellipsis)),
                    ],
                  ),
                  const Padding(padding: EdgeInsets.symmetric(vertical: 12), child: Divider(height: 1, color: AppColors.line)),
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.center,
                    children: [
                      Text(formatMoney(listing.rent), style: AppText.heading),
                      Text(' / month', style: AppText.caption),
                      const Spacer(),
                      StatusPill(text: 'Total ${formatMoney(listing.cost.monthly)}'),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPhoto() {
    final cover = listing.coverUrl;
    return SizedBox(
      height: 170,
      width: double.infinity,
      child: Stack(
        fit: StackFit.expand,
        children: [
          cover == null
              ? Container(color: AppColors.soft, child: const Icon(Icons.apartment, color: AppColors.inactive, size: 40))
              : CachedNetworkImage(
                  imageUrl: cover,
                  fit: BoxFit.cover,
                  placeholder: (context, url) => Container(color: AppColors.soft),
                  errorWidget: (context, url, error) => Container(
                    color: AppColors.soft,
                    child: const Icon(Icons.broken_image_outlined, color: AppColors.inactive),
                  ),
                ),
          if (listing.roomType.isNotEmpty)
            Positioned(left: 12, top: 12, child: StatusPill(text: _capitalize(listing.roomType), tone: PillTone.dark)),
          if (onHeartTap != null)
            Positioned(
              right: 4,
              top: 4,
              child: Semantics(
                button: true,
                label: isSaved ? 'Remove from saved' : 'Save',
                child: InkWell(
                  onTap: onHeartTap,
                  customBorder: const CircleBorder(),
                  child: Container(
                    width: 44,
                    height: 44,
                    alignment: Alignment.center,
                    child: Container(
                      width: 34,
                      height: 34,
                      decoration: const BoxDecoration(color: AppColors.white, shape: BoxShape.circle),
                      child: Icon(
                        isSaved ? Icons.favorite : Icons.favorite_border,
                        size: 18,
                        color: isSaved ? AppColors.redText : AppColors.ink,
                      ),
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  static String _capitalize(String text) => text.isEmpty ? text : text[0].toUpperCase() + text.substring(1);
}
