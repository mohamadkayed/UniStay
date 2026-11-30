import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/section_label.dart';

// A mono label and a white card with rows under it (NOTIFICATIONS, APP, ACCOUNT)
class SettingsCard extends StatelessWidget {
  final String label;
  final List<Widget> rows;

  const SettingsCard({super.key, required this.label, required this.rows});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(padding: const EdgeInsets.only(left: 4, bottom: 8), child: SectionLabel(label)),
        Container(
          decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.line)),
          clipBehavior: Clip.antiAlias,
          child: Column(
            children: [
              for (var index = 0; index < rows.length; index++) ...[
                if (index > 0) const Divider(height: 1, color: AppColors.line),
                rows[index],
              ],
            ],
          ),
        ),
      ],
    );
  }
}

// A row with a title, and on the right: a value, a chevron (when onTap is set) or nothing
class SettingsRow extends StatelessWidget {
  final String title;
  final String? value;
  final VoidCallback? onTap;

  const SettingsRow({super.key, required this.title, this.value, this.onTap});

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      child: ConstrainedBox(
        constraints: const BoxConstraints(minHeight: 56),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Row(
            children: [
              Expanded(child: Text(title, style: AppText.body)),
              if (value != null) Text(value!, style: AppText.body.copyWith(color: AppColors.muted)),
              if (onTap != null) const Icon(Icons.chevron_right, color: AppColors.inactive),
            ],
          ),
        ),
      ),
    );
  }
}

// A row with a title and a switch
class SettingsSwitchRow extends StatelessWidget {
  final String title;
  final bool value;
  final ValueChanged<bool> onChanged;

  const SettingsSwitchRow({super.key, required this.title, required this.value, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    return ConstrainedBox(
      constraints: const BoxConstraints(minHeight: 56),
      child: Padding(
        padding: const EdgeInsets.only(left: 16, right: 8),
        child: Row(
          children: [
            Expanded(child: Text(title, style: AppText.body)),
            Switch(value: value, activeThumbColor: AppColors.ink, onChanged: onChanged),
          ],
        ),
      ),
    );
  }
}
