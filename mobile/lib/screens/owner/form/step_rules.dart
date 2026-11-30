import 'package:flutter/material.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/utils/profile_options.dart';
import '../../../core/widgets/app_chip.dart';
import '../../../core/widgets/app_text_field.dart';
import '../../../core/widgets/secondary_button.dart';
import 'listing_draft.dart';
import 'step_title.dart';

// Step 4: house rules. Ready-made chips, plus rules the owner writes.
class StepRules extends StatefulWidget {
  final ListingDraft draft;
  final VoidCallback onChanged;

  const StepRules({super.key, required this.draft, required this.onChanged});

  @override
  State<StepRules> createState() => _StepRulesState();
}

class _StepRulesState extends State<StepRules> {
  final TextEditingController _customController = TextEditingController();
  String? _errorText;

  @override
  void dispose() {
    _customController.dispose();
    super.dispose();
  }

  void _toggle(String rule) {
    final rules = widget.draft.rules;
    rules.contains(rule) ? rules.remove(rule) : rules.add(rule);
    widget.onChanged();
  }

  void _addCustom() {
    final rule = _customController.text.trim();
    if (rule.length < 2 || rule.length > 200) {
      setState(() => _errorText = 'Write the rule in 2 to 200 characters');
      return;
    }
    if (widget.draft.rules.length >= 20) {
      setState(() => _errorText = 'You can add up to 20 rules');
      return;
    }
    setState(() => _errorText = null);
    widget.draft.rules.add(rule);
    _customController.clear();
    widget.onChanged();
  }

  @override
  Widget build(BuildContext context) {
    // The ready-made rules first, then the ones the owner wrote
    final custom = widget.draft.rules.where((rule) => !ProfileOptions.houseRules.contains(rule)).toList();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const StepTitle('House rules', 'Choose the rules students must follow. Optional.'),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final rule in [...ProfileOptions.houseRules, ...custom]) AppChip(text: rule, isSelected: widget.draft.rules.contains(rule), onTap: () => _toggle(rule)),
          ],
        ),
        const SizedBox(height: 24),
        Text('Add your own rule', style: AppText.caption),
        const SizedBox(height: 6),
        AppTextField(label: '', controller: _customController, hint: 'For example: Shoes off inside', errorText: _errorText),
        const SizedBox(height: 12),
        SecondaryButton(text: 'Add rule', icon: Icons.add, onPressed: _addCustom),
      ],
    );
  }
}
