import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/app_text_field.dart';

// One line of the "Monthly costs" list: icon tile, name, small text and a "$" input
class CostInputRow extends StatelessWidget {
  final String name;
  final String subText;
  final IconData icon;
  final TextEditingController controller;
  final ValueChanged<String> onChanged;

  const CostInputRow({
    super.key,
    required this.name,
    required this.subText,
    required this.icon,
    required this.controller,
    required this.onChanged,
  });

  // A guess from the name: the owner can call a cost anything
  static IconData iconFor(String name) {
    final lower = name.toLowerCase();
    if (lower.contains('rent')) return Icons.home_outlined;
    if (lower.contains('generator')) return Icons.electrical_services;
    if (lower.contains('electric')) return Icons.bolt;
    if (lower.contains('water')) return Icons.water_drop_outlined;
    if (lower.contains('internet') || lower.contains('wifi')) return Icons.wifi;
    if (lower.contains('transport')) return Icons.directions_bus_outlined;
    return Icons.payments_outlined;
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        children: [
          Container(
            width: 44,
            height: 44,
            decoration: BoxDecoration(color: AppColors.soft, borderRadius: BorderRadius.circular(12)),
            child: Icon(icon, size: 20, color: AppColors.ink),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(name, style: AppText.body.copyWith(fontWeight: FontWeight.w600), maxLines: 1, overflow: TextOverflow.ellipsis),
                Text(subText, style: AppText.small),
              ],
            ),
          ),
          SizedBox(
            width: 104,
            child: AppTextField(
              label: '',
              controller: controller,
              prefixText: '\$',
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              onChanged: onChanged,
            ),
          ),
        ],
      ),
    );
  }
}
