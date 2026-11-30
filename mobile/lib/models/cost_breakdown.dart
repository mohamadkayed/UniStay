// What a dorm really costs: rent + extras (generator, water...) per month, semester and year
class CostItem {
  final String name;
  final double amount;
  CostItem({required this.name, required this.amount});

  factory CostItem.fromJson(Map<String, dynamic> json) {
    return CostItem(name: json['name']?.toString() ?? '', amount: (json['amount'] ?? 0).toDouble());
  }
}

class CostBreakdown {
  final double rent;
  final List<CostItem> extras;
  final double monthly;
  final double semester;
  final double year;

  CostBreakdown({
    required this.rent,
    required this.extras,
    required this.monthly,
    required this.semester,
    required this.year,
  });

  factory CostBreakdown.fromJson(Map<String, dynamic> json, {required double rent, required List<CostItem> extras}) {
    return CostBreakdown(
      rent: rent,
      extras: extras,
      monthly: (json['monthly'] ?? rent).toDouble(),
      semester: (json['semester'] ?? 0).toDouble(),
      year: (json['year'] ?? 0).toDouble(),
    );
  }
}
