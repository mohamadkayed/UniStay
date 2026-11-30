import 'package:flutter/material.dart';
import '../theme/app_colors.dart';

// 5 stars in a row. With onChanged they can be tapped; without it they only show the value.
class StarRating extends StatelessWidget {
  final int value; // 0 to 5
  final double size;
  final ValueChanged<int>? onChanged;

  const StarRating({super.key, required this.value, this.size = 22, this.onChanged});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: List.generate(5, (index) {
        final star = Icon(index < value ? Icons.star_rounded : Icons.star_outline_rounded, size: size, color: index < value ? AppColors.ink : AppColors.inactive);
        if (onChanged == null) return star;
        return Semantics(
          button: true,
          label: '${index + 1} stars',
          child: InkWell(
            onTap: () => onChanged!(index + 1),
            customBorder: const CircleBorder(),
            child: Padding(padding: const EdgeInsets.all(4), child: star),
          ),
        );
      }),
    );
  }
}
