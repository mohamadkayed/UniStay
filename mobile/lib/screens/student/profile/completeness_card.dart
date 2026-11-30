import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';

// "Your profile is 80% complete", a progress bar and a tip.
// The percent is simple: how many of these answers are filled in.
class CompletenessCard extends StatelessWidget {
  final Map<String, dynamic> profile;

  const CompletenessCard({super.key, required this.profile});

  // (what is asked, is it filled in, the tip when it is not)
  List<(bool, String)> get _checks {
    final preferences = (profile['preferences'] as Map?) ?? {};
    final roommate = (profile['roommateProfile'] as Map?) ?? {};
    bool hasText(dynamic value) => value != null && value.toString().trim().isNotEmpty;
    bool hasList(dynamic value) => value is List && value.isNotEmpty;

    return [
      (hasText(profile['fullName']), 'Add your name'),
      (hasText(profile['phone']), 'Add your phone number'),
      (hasText(profile['university']), 'Choose your university'),
      (hasText(profile['major']), 'Add your major so we can match you better'),
      (hasText(profile['year']), 'Choose your study year'),
      (hasText(preferences['maxBudget']), 'Set your monthly budget'),
      (hasList(preferences['roomTypes']), 'Choose the room types you like'),
      (hasList(preferences['cities']), 'Choose the cities you want to live in'),
      (hasText(preferences['transportMode']), 'Tell us how you get to campus'),
      (hasText(roommate['sleepSchedule']), 'Add your lifestyle to find a roommate'),
    ];
  }

  @override
  Widget build(BuildContext context) {
    final checks = _checks;
    final filled = checks.where((check) => check.$1).length;
    final percent = (filled / checks.length * 100).round();
    final missing = checks.where((check) => !check.$1).firstOrNull;

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.line)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Your profile is $percent% complete', style: AppText.body.copyWith(fontWeight: FontWeight.w600)),
          const SizedBox(height: 10),
          ClipRRect(
            borderRadius: BorderRadius.circular(999),
            child: LinearProgressIndicator(value: percent / 100, minHeight: 8, color: AppColors.ink, backgroundColor: AppColors.soft),
          ),
          const SizedBox(height: 10),
          Text(missing?.$2 ?? 'Great! Everything is filled in.', style: AppText.caption),
        ],
      ),
    );
  }
}
