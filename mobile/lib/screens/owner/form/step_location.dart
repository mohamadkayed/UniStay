import 'package:flutter/material.dart';
import '../../../core/utils/profile_options.dart';
import '../../../core/widgets/app_dropdown.dart';
import '../../../core/widgets/app_text_field.dart';
import '../../../core/widgets/info_card.dart';
import 'listing_draft.dart';
import 'step_title.dart';

// Step 6: area, street and building. There is no map: the position is the center of the area.
class StepLocation extends StatelessWidget {
  final ListingDraft draft;
  final Map<String, String> errors;
  final VoidCallback onChanged;

  const StepLocation({super.key, required this.draft, required this.errors, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const StepTitle('Location', 'Where is the home?'),
        AppDropdown(
          label: 'Area',
          value: draft.city,
          items: {for (final city in ProfileOptions.cities) city: city},
          errorText: errors['city'],
          onChanged: (value) {
            if (value != draft.city) {
              draft.lat = null;
              draft.lng = null;
            }
            draft.city = value;
            onChanged();
          },
        ),
        const SizedBox(height: 16),
        AppTextField(label: 'Street', controller: draft.street, hint: 'Bliss Street', errorText: errors['address'], onChanged: (_) => onChanged()),
        const SizedBox(height: 16),
        AppTextField(label: 'Building (optional)', controller: draft.building, hint: 'Building 12, 3rd floor', onChanged: (_) => onChanged()),
        const SizedBox(height: 20),
        const InfoCard(icon: Icons.info_outline, text: 'Students see the area and street. The map position is set to the center of the area.'),
      ],
    );
  }
}
