import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text.dart';
import '../../../core/widgets/section_label.dart';
import '../../../models/listing.dart';

// One tile for each nearby university. The student's own university has a 2px black border.
class CommuteSection extends StatelessWidget {
  final List<NearbyCampus> campuses;
  final String? myCampusId;
  final String Function(String campusId) nameOf;

  const CommuteSection({super.key, required this.campuses, required this.myCampusId, required this.nameOf});

  @override
  Widget build(BuildContext context) {
    if (campuses.isEmpty) return const SizedBox.shrink();
    final sorted = [...campuses]..sort((first, second) => first.distanceKm.compareTo(second.distanceKm));

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const SectionLabel('Commute'),
        const SizedBox(height: 10),
        SizedBox(
          height: 96,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: sorted.length > 5 ? 5 : sorted.length,
            separatorBuilder: (context, index) => const SizedBox(width: 10),
            itemBuilder: (context, index) {
              final campus = sorted[index];
              final isMine = campus.campusId == myCampusId;
              final minutes = (campus.distanceKm * 12).round(); // walking: 12 minutes per km
              return Container(
                width: 140,
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: AppColors.white,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: isMine ? AppColors.ink : AppColors.line, width: isMine ? 2 : 1),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('${nameOf(campus.campusId)} · Walking', style: AppText.caption, maxLines: 1, overflow: TextOverflow.ellipsis),
                    const SizedBox(height: 4),
                    Text('$minutes min', style: AppText.heading),
                    Text('\$0/mo', style: AppText.caption),
                  ],
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}
