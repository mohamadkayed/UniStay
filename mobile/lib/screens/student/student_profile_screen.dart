import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/utils/text_helpers.dart';
import '../../core/widgets/error_retry.dart';
import '../../core/widgets/icon_circle_button.dart';
import '../../core/widgets/loading_skeleton.dart';
import '../../core/widgets/section_label.dart';
import '../../core/widgets/status_pill.dart';
import '../../providers/auth_provider.dart';
import '../../providers/profile_provider.dart';
import 'profile/completeness_card.dart';
import 'profile/menu_row.dart';

// M18. The student's profile page: who they are, how complete it is, and the menus.
class StudentProfileScreen extends StatefulWidget {
  const StudentProfileScreen({super.key});

  @override
  State<StudentProfileScreen> createState() => _StudentProfileScreenState();
}

class _StudentProfileScreenState extends State<StudentProfileScreen> {
  @override
  void initState() {
    super.initState();
    context.read<ProfileProvider>().load();
  }

  Future<void> _confirmLogout() async {
    final shouldLogout = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Log out?'),
        content: const Text('You will need to log in again to see your saved homes and messages.'),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(false), child: const Text('Cancel')),
          TextButton(
            onPressed: () => Navigator.of(context).pop(true),
            child: Text('Log out', style: TextStyle(color: AppColors.redText)),
          ),
        ],
      ),
    );
    if (shouldLogout != true || !mounted) return;
    await context.read<AuthProvider>().logout(); // clears the token
    if (mounted) context.go('/login');
  }

  @override
  Widget build(BuildContext context) {
    final profileProvider = context.watch<ProfileProvider>();
    return Scaffold(
      body: SafeArea(child: _buildBody(profileProvider)),
    );
  }

  Widget _buildBody(ProfileProvider provider) {
    if (!provider.isLoaded && provider.errorMessage != null) {
      return ErrorRetry(message: provider.errorMessage!, onRetry: () => provider.load());
    }
    if (!provider.isLoaded) {
      return ListView(padding: const EdgeInsets.all(20), children: const [
        LoadingSkeleton(height: 80, radius: 16),
        SizedBox(height: 16),
        LoadingSkeleton(height: 90, radius: 16),
        SizedBox(height: 16),
        LoadingSkeleton(height: 280, radius: 16),
      ]);
    }

    final profile = provider.profile;
    final name = profile['fullName']?.toString() ?? '';
    final year = profile['year'];
    final info = ['Student', if (provider.universityId != null) provider.shortNameOf(provider.universityId), if (year != null) 'Year $year'].join(' · ');

    return RefreshIndicator(
      color: AppColors.ink,
      onRefresh: () => provider.load(force: true),
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 24),
        children: [
          Row(
            children: [
              const Expanded(child: SectionLabel('Profile')),
              IconCircleButton(icon: Icons.settings_outlined, tooltip: 'Settings', onPressed: () => context.push('/settings')),
            ],
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              CircleAvatar(
                radius: 32,
                backgroundColor: AppColors.ink,
                child: Text(initialsOf(name), style: AppText.heading.copyWith(color: AppColors.white)),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(name, style: AppText.headingLarge),
                    const SizedBox(height: 2),
                    Text(info, style: AppText.caption),
                    const SizedBox(height: 8),
                    const StatusPill(text: 'Email verified', tone: PillTone.green, icon: Icons.check),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),
          CompletenessCard(profile: profile),
          const SizedBox(height: 16),
          _menuCard([
            MenuRow(icon: Icons.person_outline, text: 'Personal info', onTap: () => context.push('/profile/personal')),
            MenuRow(icon: Icons.account_balance_wallet_outlined, text: 'Campus & budget', onTap: () => context.push('/profile/campus-budget')),
            MenuRow(icon: Icons.nightlight_outlined, text: 'Lifestyle', onTap: () => context.push('/profile/lifestyle')),
            MenuRow(icon: Icons.star_outline, text: 'My reviews', onTap: () => context.push('/profile/reviews')),
            MenuRow(icon: Icons.lock_outline, text: 'Account & password', onTap: () => context.push('/profile/account')),
          ]),
          const SizedBox(height: 16),
          _menuCard([
            MenuRow(icon: Icons.notifications_none, text: 'Notifications', onTap: () => context.push('/notification-permission')),
            // TODO: open a help page when it is built
            MenuRow(
              icon: Icons.help_outline,
              text: 'Help & support',
              onTap: () => ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Help & support is coming soon.'))),
            ),
            MenuRow(icon: Icons.logout, text: 'Log out', isDanger: true, onTap: _confirmLogout),
          ]),
        ],
      ),
    );
  }

  Widget _menuCard(List<Widget> rows) {
    return Container(
      decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.line)),
      clipBehavior: Clip.antiAlias,
      child: Column(
        children: [
          for (var index = 0; index < rows.length; index++) ...[
            if (index > 0) const Divider(height: 1, color: AppColors.line),
            rows[index],
          ],
        ],
      ),
    );
  }
}
