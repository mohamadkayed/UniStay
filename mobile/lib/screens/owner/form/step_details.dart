import 'package:flutter/material.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/utils/profile_options.dart';
import '../../../core/widgets/app_chip.dart';
import '../../../core/widgets/app_dropdown.dart';
import '../../../core/widgets/app_text_field.dart';
import '../../../core/widgets/segmented_tabs.dart';
import 'listing_draft.dart';
import 'step_title.dart';

// Step 1: title, type, who can live here, area, nearest university and the description
class StepDetails extends StatelessWidget {
  final ListingDraft draft;
  final Map<String, String> errors;
  final List<Map<String, dynamic>> universities; // campuses from GET /universities
  final VoidCallback onChanged;

  const StepDetails({super.key, required this.draft, required this.errors, required this.universities, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    final policyKeys = ProfileOptions.policies.keys.toList();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const StepTitle('Property details', 'Tell students what this home is.'),
        AppTextField(label: 'Title', controller: draft.title, hint: 'Bliss Street Single Room', errorText: errors['title'], onChanged: (_) => onChanged()),
        const SizedBox(height: 16),
        AppDropdown(
          label: 'Property type',
          value: draft.propertyType,
          items: ProfileOptions.propertyTypes,
          hint: 'Choose a type',
          errorText: errors['propertyType'],
          onChanged: (value) {
            draft.propertyType = value;
            onChanged();
          },
        ),
        const SizedBox(height: 16),
        Text('Who can live here?', style: AppText.caption),
        const SizedBox(height: 6),
        SegmentedTabs(
          tabs: ProfileOptions.policies.values.toList(),
          selectedIndex: policyKeys.indexOf(draft.genderPolicy ?? ''),
          onChanged: (index) {
            draft.genderPolicy = policyKeys[index];
            onChanged();
          },
        ),
        FieldError(errors['genderPolicy']),
        const SizedBox(height: 16),
        AppDropdown(
          label: 'Area',
          value: draft.city,
          items: {for (final city in ProfileOptions.cities) city: city},
          hint: 'Choose the area',
          errorText: errors['city'],
          onChanged: (value) {
            if (value != draft.city) {
              draft.lat = null; // the position follows the city
              draft.lng = null;
            }
            draft.city = value;
            onChanged();
          },
        ),
        const SizedBox(height: 16),
        Text('Nearest university', style: AppText.caption),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final campus in universities)
              AppChip(
                text: (campus['shortName'] ?? campus['name']).toString(),
                isSelected: draft.universityId == campus['_id'].toString(),
                onTap: () {
                  draft.universityId = campus['_id'].toString();
                  onChanged();
                },
              ),
          ],
        ),
        FieldError(errors['university']),
        const SizedBox(height: 16),
        AppTextField(
          label: 'Description',
          controller: draft.description,
          hint: 'The room, the building, the neighbourhood...',
          maxLines: 5,
          errorText: errors['description'],
          onChanged: (_) => onChanged(),
        ),
      ],
    );
  }
}
