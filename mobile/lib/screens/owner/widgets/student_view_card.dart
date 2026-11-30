import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/utils/profile_options.dart';
import '../../../core/widgets/listing_card.dart';
import '../../../core/widgets/status_pill.dart';
import '../../../models/listing.dart';

// A short version of the details page: this is how students will see the listing
class StudentViewCard extends StatelessWidget {
  final Listing listing;

  const StudentViewCard({super.key, required this.listing});

  @override
  Widget build(BuildContext context) {
    final cover = listing.coverUrl;
    final roomType = ProfileOptions.roomTypes[listing.roomType] ?? listing.roomType;
    final policy = ProfileOptions.policies[listing.genderPolicy] ?? '';
    final location = [listing.city, listing.address].where((part) => part.isNotEmpty).join(' · ');

    return Container(
      decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.line)),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            height: 170,
            width: double.infinity,
            child: cover == null
                ? Container(color: AppColors.soft, child: const Icon(Icons.apartment, size: 40, color: AppColors.inactive))
                : CachedNetworkImage(imageUrl: cover, fit: BoxFit.cover, errorWidget: (context, url, error) => Container(color: AppColors.soft)),
          ),
          Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: [
                    if (roomType.isNotEmpty) StatusPill(text: roomType),
                    if (policy.isNotEmpty) StatusPill(text: policy),
                    if (listing.isAvailable) const StatusPill(text: 'Available', tone: PillTone.green),
                  ],
                ),
                const SizedBox(height: 10),
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(child: Text(listing.title, style: AppText.heading)),
                    const SizedBox(width: 8),
                    Text('${formatMoney(listing.rent)}/bed', style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
                  ],
                ),
                if (location.isNotEmpty) ...[
                  const SizedBox(height: 4),
                  Row(children: [
                    const Icon(Icons.place_outlined, size: 16, color: AppColors.muted),
                    const SizedBox(width: 4),
                    Expanded(child: Text(location, style: AppText.caption, maxLines: 1, overflow: TextOverflow.ellipsis)),
                  ]),
                ],
                const SizedBox(height: 14),
                _costBox(),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // The total comes from the server (costSummary), the same number students see
  Widget _costBox() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(color: AppColors.ink, borderRadius: BorderRadius.circular(14)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('TRUE MONTHLY COST', style: AppText.label.copyWith(color: AppColors.onDarkMuted)),
          const SizedBox(height: 4),
          Text(formatMoney(listing.cost.monthly), style: AppText.title.copyWith(color: AppColors.white)),
          const SizedBox(height: 8),
          _line('Rent', listing.rent),
          for (final extra in listing.cost.extras) _line(extra.name, extra.amount),
        ],
      ),
    );
  }

  Widget _line(String name, double amount) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 2),
      child: Row(
        children: [
          Expanded(child: Text(name, style: AppText.caption.copyWith(color: AppColors.onDarkMuted))),
          Text(formatMoney(amount), style: AppText.caption.copyWith(color: AppColors.white)),
        ],
      ),
    );
  }
}
