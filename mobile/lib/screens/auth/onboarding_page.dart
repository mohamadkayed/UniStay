import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/widgets/section_label.dart';
import '../../core/widgets/status_pill.dart';

// The text and photo of one onboarding page
class OnboardingPageData {
  final String image;
  final String title;
  final String text;
  const OnboardingPageData({required this.image, required this.title, required this.text});
}

// One page: rounded photo (360px), "01 / 03" label, title and one line of text.
// showCostCard puts the white "True monthly cost" card on the photo (page 1 only).
class OnboardingPage extends StatelessWidget {
  final OnboardingPageData data;
  final int index;
  final int total;
  final bool showCostCard;

  const OnboardingPage({
    super.key,
    required this.data,
    required this.index,
    required this.total,
    this.showCostCard = false,
  });

  @override
  Widget build(BuildContext context) {
    final number = '${(index + 1).toString().padLeft(2, '0')} / ${total.toString().padLeft(2, '0')}';
    return SingleChildScrollView(
      padding: const EdgeInsets.symmetric(horizontal: 20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            height: 360,
            child: ClipRRect(
              borderRadius: BorderRadius.circular(24),
              child: Stack(
                fit: StackFit.expand,
                children: [
                  Image.asset(
                    data.image,
                    fit: BoxFit.cover,
                    errorBuilder: (context, error, stack) => Container(color: AppColors.soft),
                  ),
                  if (showCostCard) const Positioned(left: 12, right: 12, bottom: 12, child: _CostCard()),
                ],
              ),
            ),
          ),
          const SizedBox(height: 20),
          SectionLabel(number),
          const SizedBox(height: 8),
          Text(data.title, style: AppText.title),
          const SizedBox(height: 8),
          Text(data.text, style: AppText.body.copyWith(color: AppColors.muted)),
        ],
      ),
    );
  }
}

class _CostCard extends StatelessWidget {
  const _CostCard();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(16)),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const SectionLabel('True monthly cost'),
                const SizedBox(height: 4),
                Row(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    Text('\$475', style: AppText.title),
                    const SizedBox(width: 6),
                    Padding(
                      padding: const EdgeInsets.only(bottom: 4),
                      child: Text('(rent \$390)', style: AppText.caption),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const StatusPill(text: 'Verified', tone: PillTone.green, icon: Icons.check),
        ],
      ),
    );
  }
}
