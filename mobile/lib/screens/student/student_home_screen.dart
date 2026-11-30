import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/widgets/error_retry.dart';
import '../../core/widgets/icon_circle_button.dart';
import '../../core/widgets/listing_card.dart';
import '../../core/widgets/loading_skeleton.dart';
import '../../core/widgets/section_label.dart';
import '../../models/listing.dart';
import '../../providers/profile_provider.dart';
import '../../providers/saved_provider.dart';
import '../../services/inquiry_service.dart';
import '../../services/listing_service.dart';
import '../../services/notification_service.dart';
import 'widgets/budget_card.dart';
import 'widgets/recommended_card.dart';
import 'widgets/stat_tile.dart';

// M07. The first tab of the student: greeting, budget, numbers and recommended homes.
class StudentHomeScreen extends StatefulWidget {
  const StudentHomeScreen({super.key});

  @override
  State<StudentHomeScreen> createState() => _StudentHomeScreenState();
}

class _StudentHomeScreenState extends State<StudentHomeScreen> {
  bool _isLoading = true;
  String? _errorMessage;
  List<Listing> _recommended = [];
  int _inquiryCount = 0;
  int _unreadCount = 0;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final profile = context.read<ProfileProvider>();
    final saved = context.read<SavedProvider>();
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    await profile.load(force: true);
    await saved.load(force: true);
    if (profile.errorMessage != null) {
      if (mounted) {
        setState(() {
          _errorMessage = profile.errorMessage;
          _isLoading = false;
        });
      }
      return;
    }

    try {
      // Homes near the student's campus, inside the student's budget
      final maxBudget = profile.preferences['maxBudget'];
      final results = await Future.wait([
        ListingService().search(
          filters: {'university': profile.universityId, 'maxRent': maxBudget, 'sort': 'distance'}..removeWhere((key, value) => value == null),
          limit: 6,
        ),
        InquiryService().getMine(limit: 1),
        NotificationService().getAll(limit: 1),
      ]);
      if (!mounted) return;
      setState(() {
        _recommended = (results[0] as PageResult<Listing>).items;
        _inquiryCount = (results[1] as PageResult).total;
        _unreadCount = (results[2] as ({List items, int unreadCount})).unreadCount;
      });
    } on ApiException catch (error) {
      if (mounted) setState(() => _errorMessage = error.message);
    }
    if (mounted) setState(() => _isLoading = false);
  }

  String _greeting() {
    final hour = DateTime.now().hour;
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }

  @override
  Widget build(BuildContext context) {
    final profile = context.watch<ProfileProvider>();

    return Scaffold(
      body: SafeArea(
        child: _errorMessage != null
            ? ErrorRetry(message: _errorMessage!, onRetry: _load)
            : RefreshIndicator(
                color: AppColors.ink,
                onRefresh: _load,
                child: ListView(
                  physics: const AlwaysScrollableScrollPhysics(),
                  padding: const EdgeInsets.fromLTRB(20, 12, 20, 24),
                  children: _isLoading ? _buildSkeleton() : _buildContent(profile),
                ),
              ),
      ),
    );
  }

  List<Widget> _buildSkeleton() {
    return const [
      LoadingSkeleton(height: 56, radius: 14),
      SizedBox(height: 16),
      LoadingSkeleton(height: 52, radius: 14),
      SizedBox(height: 16),
      LoadingSkeleton(height: 120, radius: 18),
      SizedBox(height: 16),
      LoadingSkeleton(height: 80, radius: 16),
      SizedBox(height: 24),
      LoadingSkeleton(height: 200, radius: 16),
    ];
  }

  List<Widget> _buildContent(ProfileProvider profile) {
    final shortName = profile.shortNameOf(profile.universityId);
    final maxBudget = profile.preferences['maxBudget'];
    final roomTypes = (profile.preferences['roomTypes'] as List?) ?? [];
    final roomText = roomTypes.isEmpty ? 'Any room' : '${roomTypes.first.toString()[0].toUpperCase()}${roomTypes.first.toString().substring(1)} room';
    final savedCount = context.watch<SavedProvider>().count;

    return [
      Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const SectionLabel('Student'),
                const SizedBox(height: 4),
                Text('${_greeting()}, ${profile.firstName}', style: AppText.titleMedium),
              ],
            ),
          ),
          IconCircleButton(
            icon: Icons.notifications_none,
            tooltip: 'Notifications',
            showDot: _unreadCount > 0,
            onPressed: () => context.push('/notifications'),
          ),
        ],
      ),
      const SizedBox(height: 16),
      _SearchBarButton(text: 'Search homes near $shortName', onTap: () => context.go('/student/search')),
      const SizedBox(height: 16),
      BudgetCard(
        budgetText: maxBudget == null ? 'Set your budget' : 'Up to ${formatMoney((maxBudget as num).toDouble())}',
        detailText: '$roomText · near $shortName · total cost',
        onCalculatorTap: _recommended.isEmpty ? null : () => context.push('/cost-calculator/${_recommended.first.id}'),
      ),
      const SizedBox(height: 16),
      Row(
        children: [
          Expanded(child: StatTile(value: '$savedCount', label: 'Saved homes', onTap: () => context.go('/student/wishlist'))),
          const SizedBox(width: 10),
          Expanded(child: StatTile(value: '$_inquiryCount', label: 'Inquiries', onTap: () => context.go('/student/inquiries'))),
          const SizedBox(width: 10),
          Expanded(child: StatTile(value: '$_unreadCount', label: 'Unread', onTap: () => context.push('/notifications'))),
        ],
      ),
      const SizedBox(height: 24),
      Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text('Recommended for you', style: AppText.heading),
          TextButton(onPressed: () => context.go('/student/search'), child: const Text('See all')),
        ],
      ),
      const SizedBox(height: 8),
      if (_recommended.isEmpty)
        Text('No homes match your budget yet. Try the Search tab.', style: AppText.body.copyWith(color: AppColors.muted))
      else
        SizedBox(
          height: 250,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: _recommended.length,
            separatorBuilder: (context, index) => const SizedBox(width: 12),
            itemBuilder: (context, index) => RecommendedCard(
              listing: _recommended[index],
              onTap: () => context.push('/listing/${_recommended[index].id}'),
            ),
          ),
        ),
    ];
  }
}

// The white search bar: it is a button, the real search is on the Search tab
class _SearchBarButton extends StatelessWidget {
  final String text;
  final VoidCallback onTap;
  const _SearchBarButton({required this.text, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Material(
      color: AppColors.white,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14), side: const BorderSide(color: AppColors.line)),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: SizedBox(
          height: 52,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14),
            child: Row(
              children: [
                const Icon(Icons.search, color: AppColors.muted),
                const SizedBox(width: 10),
                Expanded(child: Text(text, style: AppText.body.copyWith(color: AppColors.muted), maxLines: 1, overflow: TextOverflow.ellipsis)),
                const Icon(Icons.tune, color: AppColors.ink),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
