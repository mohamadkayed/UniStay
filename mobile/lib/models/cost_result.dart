// The answer of POST /api/cost/calculate. Every number is worked out by the server.
class CostResult {
  final double monthly;
  final double semester;
  final double year;
  final double transportCost;
  final int extraPercent; // how much more than the rent you really pay
  final double depositPerMonth;
  final double monthlyWithDeposit;

  CostResult({
    required this.monthly,
    required this.semester,
    required this.year,
    required this.transportCost,
    required this.extraPercent,
    required this.depositPerMonth,
    required this.monthlyWithDeposit,
  });

  factory CostResult.fromJson(Map<String, dynamic> json) {
    return CostResult(
      monthly: (json['monthly'] ?? 0).toDouble(),
      semester: (json['semester'] ?? 0).toDouble(),
      year: (json['year'] ?? 0).toDouble(),
      transportCost: (json['transportCost'] ?? 0).toDouble(),
      extraPercent: (json['extraPercent'] ?? 0).toInt(),
      depositPerMonth: (json['depositPerMonth'] ?? 0).toDouble(),
      monthlyWithDeposit: (json['monthlyWithDeposit'] ?? 0).toDouble(),
    );
  }
}
