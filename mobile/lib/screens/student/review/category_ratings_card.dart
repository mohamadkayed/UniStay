import 'package:flutter/material.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/app_card.dart';
import '../../../core/widgets/star_rating.dart';

// The four small ratings: Cleanliness, Value for money, Owner, Location.
// ratings is { key the server expects: stars }, 0 = not rated.
class CategoryRatingsCard extends StatelessWidget {
  static const categories = {
    'cleanliness': 'Cleanliness',
    'value': 'Value for money',
    'owner': 'Owner',
    'location': 'Location',
  };

  final Map<String, int> ratings;
  final void Function(String key, int stars) onChanged;

  const CategoryRatingsCard({super.key, required this.ratings, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    return AppCard(
      child: Column(
        children: [
          for (final entry in categories.entries)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 4),
              child: Row(
                children: [
                  Expanded(child: Text(entry.value, style: AppText.body)),
                  StarRating(value: ratings[entry.key] ?? 0, size: 22, onChanged: (stars) => onChanged(entry.key, stars)),
                ],
              ),
            ),
        ],
      ),
    );
  }
}
