import 'package:flutter/material.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/utils/amenity_info.dart';
import '../../../core/utils/profile_options.dart';
import '../../../core/widgets/app_chip.dart';
import '../../../core/widgets/segmented_tabs.dart';
import 'listing_draft.dart';
import 'step_title.dart';

// Step 3: room type, how many students fit, bathroom and amenities
class StepRoom extends StatelessWidget {
  final ListingDraft draft;
  final Map<String, String> errors;
  final VoidCallback onChanged;

  const StepRoom({super.key, required this.draft, required this.errors, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    final roomKeys = ProfileOptions.roomTypes.keys.toList();
    final bathroomKeys = ProfileOptions.bathrooms.keys.toList();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const StepTitle('Room & amenities', 'What do students get?'),
        Text('Room type', style: AppText.caption),
        const SizedBox(height: 6),
        SegmentedTabs(
          tabs: ProfileOptions.roomTypes.values.toList(),
          selectedIndex: roomKeys.indexOf(draft.roomType ?? ''),
          onChanged: (index) {
            draft.roomType = roomKeys[index];
            onChanged();
          },
        ),
        FieldError(errors['roomType']),
        const SizedBox(height: 20),
        Row(
          children: [
            Expanded(child: Text('How many students fit?', style: AppText.body)),
            IconButton.outlined(
              onPressed: draft.capacity > 1
                  ? () {
                      draft.capacity--;
                      onChanged();
                    }
                  : null,
              icon: const Icon(Icons.remove),
              tooltip: 'Fewer students',
            ),
            SizedBox(width: 36, child: Text('${draft.capacity}', textAlign: TextAlign.center, style: AppText.heading)),
            IconButton.outlined(
              onPressed: draft.capacity < 20
                  ? () {
                      draft.capacity++;
                      onChanged();
                    }
                  : null,
              icon: const Icon(Icons.add),
              tooltip: 'More students',
            ),
          ],
        ),
        const SizedBox(height: 20),
        Text('Bathroom', style: AppText.caption),
        const SizedBox(height: 6),
        SegmentedTabs(
          tabs: ProfileOptions.bathrooms.values.toList(),
          selectedIndex: bathroomKeys.indexOf(draft.bathroom ?? ''),
          onChanged: (index) {
            draft.bathroom = bathroomKeys[index];
            onChanged();
          },
        ),
        FieldError(errors['bathroom']),
        const SizedBox(height: 20),
        Text('Amenities', style: AppText.caption),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final key in AmenityInfo.keys)
              AppChip(
                text: AmenityInfo.label(key),
                icon: AmenityInfo.icon(key),
                isSelected: draft.amenities.contains(key),
                onTap: () {
                  draft.amenities.contains(key) ? draft.amenities.remove(key) : draft.amenities.add(key);
                  onChanged();
                },
              ),
          ],
        ),
      ],
    );
  }
}
