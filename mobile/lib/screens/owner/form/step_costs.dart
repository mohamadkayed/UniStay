import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/utils/profile_options.dart';
import '../../../core/widgets/app_dropdown.dart';
import '../../../core/widgets/app_text_field.dart';
import 'listing_draft.dart';
import 'step_title.dart';
import 'true_cost_bar.dart';

// Step 2: rent, deposit, minimum lease, available from and the extra monthly costs
class StepCosts extends StatelessWidget {
  final ListingDraft draft;
  final Map<String, String> errors;
  final VoidCallback onChanged;

  const StepCosts({super.key, required this.draft, required this.errors, required this.onChanged});

  Future<void> _pickDate(BuildContext context) async {
    final today = DateTime.now();
    final picked = await showDatePicker(
      context: context,
      initialDate: DateTime.tryParse(draft.availableFrom) ?? today,
      firstDate: today,
      lastDate: today.add(const Duration(days: 730)),
    );
    if (picked != null) {
      draft.availableFrom = DateFormat('yyyy-MM-dd').format(picked);
      onChanged();
    }
  }

  @override
  Widget build(BuildContext context) {
    const money = TextInputType.numberWithOptions(decimal: true);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const StepTitle('Rent & costs', 'Be honest about the extras. Students compare the true total.'),
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(child: AppTextField(label: 'Rent per bed / month', controller: draft.rent, prefixText: '\$', keyboardType: money, errorText: errors['rent'], onChanged: (_) => onChanged())),
            const SizedBox(width: 12),
            Expanded(child: AppTextField(label: 'Deposit', controller: draft.deposit, prefixText: '\$', keyboardType: money, errorText: errors['deposit'], onChanged: (_) => onChanged())),
          ],
        ),
        const SizedBox(height: 16),
        AppDropdown(
          label: 'Minimum lease',
          value: draft.minLease,
          items: ProfileOptions.minLeases,
          hint: 'Choose',
          errorText: errors['minLeaseMonths'],
          onChanged: (value) {
            draft.minLease = value;
            onChanged();
          },
        ),
        const SizedBox(height: 16),
        Text('Available from', style: AppText.caption.copyWith(color: AppColors.ink)),
        const SizedBox(height: 6),
        OutlinedButton.icon(
          onPressed: () => _pickDate(context),
          icon: const Icon(Icons.calendar_today_outlined, size: 18),
          label: Text(draft.availableFrom.isEmpty ? 'Choose a date' : draft.availableFrom),
          style: OutlinedButton.styleFrom(minimumSize: const Size.fromHeight(50), alignment: Alignment.centerLeft, foregroundColor: AppColors.ink),
        ),
        const SizedBox(height: 24),
        Text('Extra monthly costs', style: AppText.heading),
        const SizedBox(height: 8),
        for (final name in ListingDraft.fixedCosts.keys) _fixedCostRow(name),
        for (var index = 0; index < draft.customCosts.length; index++) _customCostRow(index),
        TextButton.icon(
          onPressed: () {
            draft.customCosts.add(CustomCost());
            onChanged();
          },
          icon: const Icon(Icons.add),
          label: const Text('Add another cost'),
        ),
        const SizedBox(height: 12),
        TrueCostBar(rent: ListingDraft.parseMoney(draft.rent.text), costs: draft.costsForServer()),
      ],
    );
  }

  Widget _fixedCostRow(String name) {
    final isIncluded = draft.isIncluded[name] == true;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: Padding(
              padding: const EdgeInsets.only(top: 14),
              child: Text(ListingDraft.fixedCosts[name]!, style: AppText.body),
            ),
          ),
          Column(
            children: [
              Text('Included', style: AppText.tiny),
              Switch(
                value: isIncluded,
                activeThumbColor: AppColors.ink,
                onChanged: (value) {
                  draft.isIncluded[name] = value;
                  onChanged();
                },
              ),
            ],
          ),
          SizedBox(
            width: 104,
            child: Opacity(
              opacity: isIncluded ? 0.4 : 1,
              child: IgnorePointer(
                ignoring: isIncluded,
                child: AppTextField(
                  label: '',
                  controller: draft.costAmounts[name],
                  prefixText: '\$',
                  keyboardType: const TextInputType.numberWithOptions(decimal: true),
                  errorText: isIncluded ? null : errors['cost_$name'],
                  onChanged: (_) => onChanged(),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _customCostRow(int index) {
    final cost = draft.customCosts[index];
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(child: AppTextField(label: '', controller: cost.name, hint: 'Cost name', errorText: errors['custom_name_$index'], onChanged: (_) => onChanged())),
          const SizedBox(width: 8),
          SizedBox(
            width: 104,
            child: AppTextField(
              label: '',
              controller: cost.amount,
              prefixText: '\$',
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              errorText: errors['custom_amount_$index'],
              onChanged: (_) => onChanged(),
            ),
          ),
          IconButton(
            onPressed: () {
              draft.customCosts.removeAt(index);
              onChanged();
            },
            icon: const Icon(Icons.close),
            tooltip: 'Remove this cost',
          ),
        ],
      ),
    );
  }
}
