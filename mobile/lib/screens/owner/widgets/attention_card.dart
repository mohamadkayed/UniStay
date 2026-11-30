import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';

// One line of "Needs your attention"
class AttentionItem {
  final IconData icon;
  final Color background;
  final Color foreground;
  final String title;
  final String subText;
  final VoidCallback onTap;

  AttentionItem({required this.icon, required this.background, required this.foreground, required this.title, required this.subText, required this.onTap});
}

// A white card with rows: colored icon tile, title, sub text and a chevron
class AttentionCard extends StatelessWidget {
  final List<AttentionItem> items;

  const AttentionCard({super.key, required this.items});

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.line)),
      clipBehavior: Clip.antiAlias,
      child: items.isEmpty
          ? Padding(
              padding: const EdgeInsets.all(20),
              child: Text("You're all caught up. Nothing needs your attention.", style: AppText.body.copyWith(color: AppColors.muted)),
            )
          : Column(
              children: [
                for (var index = 0; index < items.length; index++) ...[
                  if (index > 0) const Divider(height: 1, color: AppColors.line),
                  InkWell(
                    onTap: items[index].onTap,
                    child: Padding(
                      padding: const EdgeInsets.all(14),
                      child: Row(
                        children: [
                          Container(
                            width: 40,
                            height: 40,
                            decoration: BoxDecoration(color: items[index].background, borderRadius: BorderRadius.circular(12)),
                            child: Icon(items[index].icon, size: 20, color: items[index].foreground),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(items[index].title, style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
                                Text(items[index].subText, style: AppText.caption),
                              ],
                            ),
                          ),
                          const Icon(Icons.chevron_right, color: AppColors.inactive),
                        ],
                      ),
                    ),
                  ),
                ],
              ],
            ),
    );
  }
}
