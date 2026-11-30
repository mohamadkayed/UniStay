import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_text.dart';

class NavItem {
  final String label;
  final IconData icon;
  const NavItem(this.label, this.icon);
}

// White bar, top border, 84px tall. Active item is black with a 600 label, inactive is gray.
// centerButton (owner "+") sits in the middle and is not a tab: it only calls onCenterTap.
class AppBottomNav extends StatelessWidget {
  final List<NavItem> items;
  final int currentIndex;
  final ValueChanged<int> onTap;
  final VoidCallback? onCenterTap;

  const AppBottomNav({
    super.key,
    required this.items,
    required this.currentIndex,
    required this.onTap,
    this.onCenterTap,
  });

  @override
  Widget build(BuildContext context) {
    final tabs = <Widget>[];
    for (var index = 0; index < items.length; index++) {
      // The "+" goes in the middle of the row
      if (onCenterTap != null && index == items.length ~/ 2) tabs.add(_centerButton());
      tabs.add(_tab(index));
    }

    return Container(
      height: 84,
      padding: const EdgeInsets.only(bottom: 16),
      decoration: const BoxDecoration(
        color: AppColors.white,
        border: Border(top: BorderSide(color: AppColors.line)),
      ),
      child: Row(children: tabs),
    );
  }

  Widget _tab(int index) {
    final isActive = index == currentIndex;
    final color = isActive ? AppColors.ink : AppColors.inactive;
    return Expanded(
      child: InkWell(
        onTap: () => onTap(index),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(items[index].icon, color: color, size: 24),
            const SizedBox(height: 4),
            Text(
              items[index].label,
              style: AppText.tiny.copyWith(color: color, fontWeight: isActive ? FontWeight.w600 : FontWeight.w400),
            ),
          ],
        ),
      ),
    );
  }

  Widget _centerButton() {
    return Expanded(
      child: Center(
        child: Semantics(
          button: true,
          label: 'Add listing',
          child: InkWell(
            onTap: onCenterTap,
            customBorder: const CircleBorder(),
            child: Container(
              width: 52,
              height: 52,
              decoration: const BoxDecoration(color: AppColors.ink, shape: BoxShape.circle),
              child: const Icon(Icons.add, color: AppColors.white, size: 28),
            ),
          ),
        ),
      ),
    );
  }
}
