import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';

// "I am a": two cards side by side. The selected one has a 2px black border and a filled radio.
class RoleSelector extends StatelessWidget {
  final String selectedRole; // 'student' or 'owner'
  final ValueChanged<String> onChanged;

  const RoleSelector({super.key, required this.selectedRole, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: _RoleCard(
            title: 'Student',
            text: 'Find and compare homes',
            isSelected: selectedRole == 'student',
            onTap: () => onChanged('student'),
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: _RoleCard(
            title: 'Property owner',
            text: 'List and manage rooms',
            isSelected: selectedRole == 'owner',
            onTap: () => onChanged('owner'),
          ),
        ),
      ],
    );
  }
}

class _RoleCard extends StatelessWidget {
  final String title;
  final String text;
  final bool isSelected;
  final VoidCallback onTap;

  const _RoleCard({required this.title, required this.text, required this.isSelected, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      selected: isSelected,
      label: title,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Container(
          constraints: const BoxConstraints(minHeight: 112),
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: AppColors.white,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: isSelected ? AppColors.ink : AppColors.line, width: isSelected ? 2 : 1),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Radio drawn by hand: a ring, with a black dot inside when selected
              Container(
                width: 20,
                height: 20,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  border: Border.all(color: isSelected ? AppColors.ink : AppColors.inactive, width: 1.5),
                ),
                child: isSelected
                    ? Container(width: 10, height: 10, decoration: const BoxDecoration(color: AppColors.ink, shape: BoxShape.circle))
                    : null,
              ),
              const SizedBox(height: 12),
              Text(title, style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
              const SizedBox(height: 2),
              Text(text, style: AppText.caption),
            ],
          ),
        ),
      ),
    );
  }
}
