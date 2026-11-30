import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/app_card.dart';
import '../../../core/widgets/listing_card.dart';
import '../../../core/widgets/section_label.dart';
import '../../../models/listing.dart';

// "True monthly cost": a thin bar of the parts, a row for each part, and the total from the server
class CostCard extends StatelessWidget {
  final Listing listing;
  final VoidCallback onOpenCalculator;

  const CostCard({super.key, required this.listing, required this.onOpenCalculator});

  // Gray shades for the bar. The same order is used for the little dots next to the rows.
  static const _shades = [AppColors.ink, AppColors.muted, AppColors.inactive, AppColors.onDarkMuted, AppColors.line];

  @override
  Widget build(BuildContext context) {
    final cost = listing.cost;
    final parts = [('Rent', cost.rent), ...cost.extras.map((item) => (item.name, item.amount))];
    final sum = parts.fold<double>(0, (total, part) => total + part.$2);

    return AppCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const SectionLabel('True monthly cost'),
              InkWell(
                onTap: onOpenCalculator,
                child: ConstrainedBox(
                  constraints: const BoxConstraints(minHeight: 44),
                  child: Center(
                    child: Text('Open calculator', style: AppText.caption.copyWith(color: AppColors.ink, decoration: TextDecoration.underline)),
                  ),
                ),
              ),
            ],
          ),
          ClipRRect(
            borderRadius: BorderRadius.circular(4),
            child: SizedBox(
              height: 8,
              child: Row(
                children: [
                  for (var index = 0; index < parts.length; index++)
                    if (parts[index].$2 > 0)
                      Expanded(
                        flex: (parts[index].$2 * 100).round(),
                        child: Container(color: _shades[index % _shades.length]),
                      ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          for (var index = 0; index < parts.length; index++) _row(parts[index].$1, formatMoney(parts[index].$2), _shades[index % _shades.length], sum > 0),
          _row('Transport to campus', 'See calculator', AppColors.line, false, isMuted: true),
          const Padding(padding: EdgeInsets.symmetric(vertical: 10), child: Divider(height: 1, color: AppColors.line)),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text('Total per month', style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
              Text(formatMoney(cost.monthly), style: AppText.title),
            ],
          ),
          if (listing.deposit > 0) ...[
            const SizedBox(height: 8),
            Text('Deposit: ${formatMoney(listing.deposit)}, paid once. Not part of the monthly total.', style: AppText.small),
          ],
        ],
      ),
    );
  }

  Widget _row(String name, String amount, Color dotColor, bool showDot, {bool isMuted = false}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 5),
      child: Row(
        children: [
          Container(width: 8, height: 8, decoration: BoxDecoration(color: showDot ? dotColor : Colors.transparent, shape: BoxShape.circle)),
          const SizedBox(width: 10),
          Expanded(child: Text(name, style: AppText.body.copyWith(color: AppColors.muted))),
          Text(amount, style: AppText.body.copyWith(fontWeight: FontWeight.w600, color: isMuted ? AppColors.muted : AppColors.ink)),
        ],
      ),
    );
  }
}
