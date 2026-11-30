import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:package_info_plus/package_info_plus.dart';
import 'package:provider/provider.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../core/api/api_config.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/utils/app_settings.dart';
import '../../core/widgets/secondary_button.dart';
import '../../providers/auth_provider.dart';
import 'widgets/delete_account_dialog.dart';
import 'widgets/settings_widgets.dart';

// M26. Settings, the same screen for students and owners.
class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  bool _isPushOn = true;
  bool _isEmailOn = true;
  bool _isExtraOn = true;
  String _version = '';

  @override
  void initState() {
    super.initState();
    _loadValues();
  }

  Future<void> _loadValues() async {
    final push = await AppSettings.isPushOn();
    final email = await AppSettings.isEmailOn();
    final extra = await AppSettings.isExtraOn();
    final info = await PackageInfo.fromPlatform();
    if (!mounted) return;
    setState(() {
      _isPushOn = push;
      _isEmailOn = email;
      _isExtraOn = extra;
      _version = 'v${info.version}';
    });
  }

  Future<void> _openWebsitePage(String path) async {
    final opened = await launchUrl(Uri.parse('${ApiConfig.websiteUrl}$path'), mode: LaunchMode.externalApplication);
    if (!opened && mounted) ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Could not open the page.')));
  }

  Future<void> _confirmLogout() async {
    final shouldLogout = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Log out?'),
        content: const Text('You will need to log in again.'),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(false), child: const Text('Cancel')),
          TextButton(onPressed: () => Navigator.of(context).pop(true), child: const Text('Log out', style: TextStyle(color: AppColors.redText))),
        ],
      ),
    );
    if (shouldLogout != true || !mounted) return;
    await context.read<AuthProvider>().logout();
    if (mounted) context.go('/login');
  }

  // There is no "delete account" endpoint in the server, so after the confirmation we send the person to support
  Future<void> _deleteAccount() async {
    final confirmed = await showDeleteAccountDialog(context);
    if (!confirmed || !mounted) return;
    await showDialog<void>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Contact support'),
        content: const Text('Accounts are deleted by our team. Please contact support and ask them to delete your account.'),
        actions: [TextButton(onPressed: () => Navigator.of(context).pop(), child: const Text('OK'))],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isOwner = context.read<AuthProvider>().role == 'owner';
    return Scaffold(
      appBar: AppBar(title: const Text('Settings')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 32),
        children: [
          SettingsCard(label: 'Notifications', rows: [
            SettingsSwitchRow(
              title: 'Push notifications',
              value: _isPushOn,
              onChanged: (value) {
                setState(() => _isPushOn = value);
                AppSettings.setPush(value);
              },
            ),
            SettingsSwitchRow(
              title: 'Email updates',
              value: _isEmailOn,
              onChanged: (value) {
                setState(() => _isEmailOn = value);
                AppSettings.setEmail(value);
              },
            ),
            SettingsSwitchRow(
              title: isOwner ? 'Availability reminders' : 'Price drops on saved homes',
              value: _isExtraOn,
              onChanged: (value) {
                setState(() => _isExtraOn = value);
                AppSettings.setExtra(value);
              },
            ),
          ]),
          const SizedBox(height: 20),
          // Dark mode and Arabic are out of scope, so these only show the current value
          const SettingsCard(label: 'App', rows: [
            SettingsRow(title: 'Appearance', value: 'Light'),
            SettingsRow(title: 'Language', value: 'English'),
          ]),
          const SizedBox(height: 20),
          SettingsCard(label: 'Account', rows: [
            SettingsRow(title: 'Change password', onTap: () => context.push('/settings/password')),
            SettingsRow(title: 'Privacy policy', onTap: () => _openWebsitePage('/privacy')),
            SettingsRow(title: 'Terms of use', onTap: () => _openWebsitePage('/terms')),
            SettingsRow(title: 'About UniStay', value: _version),
          ]),
          const SizedBox(height: 24),
          SecondaryButton(text: 'Log out', icon: Icons.logout, onPressed: _confirmLogout),
          const SizedBox(height: 8),
          TextButton(
            onPressed: _deleteAccount,
            style: TextButton.styleFrom(minimumSize: const Size.fromHeight(52), backgroundColor: AppColors.white),
            child: Text('Delete account', style: AppText.body.copyWith(color: AppColors.redText, fontWeight: FontWeight.w600)),
          ),
        ],
      ),
    );
  }
}
