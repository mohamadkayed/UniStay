import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/utils/amenity_info.dart';
import '../../../core/widgets/section_label.dart';
import '../../../models/listing.dart';

// 2 x 2 tiles: room type, capacity, furnished, minimum lease
class FactTiles extends StatelessWidget {
  final Listing listing;
  const FactTiles({super.key, required this.listing});

  @override
  Widget build(BuildContext context) {
    final roomType = listing.roomType.isEmpty ? '-' : listing.roomType[0].toUpperCase() + listing.roomType.substring(1);
    final facts = [
      ('Room type', roomType),
      ('Capacity', listing.capacity == 1 ? '1 person' : '${listing.capacity} people'),
      ('Furnished', listing.amenities.contains('furnished') ? 'Yes' : 'No'),
      ('Min. lease', listing.minLeaseMonths == 0 ? 'Flexible' : '${listing.minLeaseMonths} months'),
    ];

    return GridView.count(
      crossAxisCount: 2,
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      mainAxisSpacing: 10,
      crossAxisSpacing: 10,
      childAspectRatio: 2.4,
      children: [
        for (final fact in facts)
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            decoration: BoxDecoration(color: AppColors.soft, borderRadius: BorderRadius.circular(14)),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(fact.$1, style: AppText.small),
                const SizedBox(height: 2),
                Text(fact.$2, style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
              ],
            ),
          ),
      ],
    );
  }
}

// "Amenities" in two columns, each with its icon
class AmenitiesGrid extends StatelessWidget {
  final List<String> amenities;
  const AmenitiesGrid({super.key, required this.amenities});

  @override
  Widget build(BuildContext context) {
    if (amenities.isEmpty) return Text('The owner has not listed amenities.', style: AppText.body.copyWith(color: AppColors.muted));

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const SectionLabel('Amenities'),
        const SizedBox(height: 10),
        GridView.count(
          crossAxisCount: 2,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          childAspectRatio: 5,
          children: [
            for (final key in amenities)
              Row(
                children: [
                  Icon(AmenityInfo.icon(key), size: 18, color: AppColors.ink),
                  const SizedBox(width: 8),
                  Expanded(child: Text(AmenityInfo.label(key), style: AppText.body, maxLines: 1, overflow: TextOverflow.ellipsis)),
                ],
              ),
          ],
        ),
      ],
    );
  }
}
