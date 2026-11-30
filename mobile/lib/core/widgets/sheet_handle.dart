import 'package:flutter/material.dart';
import '../theme/app_colors.dart';

// The small gray bar at the top of a bottom sheet
class SheetHandle extends StatelessWidget {
  const SheetHandle({super.key});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Container(
        width: 40,
        height: 4,
        margin: const EdgeInsets.only(top: 10, bottom: 14),
        decoration: BoxDecoration(color: AppColors.line, borderRadius: BorderRadius.circular(2)),
      ),
    );
  }
}
