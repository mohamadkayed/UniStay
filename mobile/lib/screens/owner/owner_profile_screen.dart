import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/utils/text_helpers.dart';
import '../../core/widgets/alert_box.dart';
import '../../core/widgets/app_text_field.dart';
import '../../core/widgets/error_retry.dart';
import '../../core/widgets/icon_circle_button.dart';
import '../../core/widgets/loading_skeleton.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/section_label.dart';
import '../../core/widgets/status_pill.dart';
import '../../providers/auth_provider.dart';
import '../../services/owner_service.dart';
import '../../services/profile_service.dart';
import '../student/profile/menu_row.dart';
import 'widgets/verification_card.dart';

// M25. The owner's profile: verification, "About you" and the menus.
class OwnerProfileScreen extends StatefulWidget {
  const OwnerProfileScreen({super.key});

  @override
  State<OwnerProfileScreen> createState() => _OwnerProfileScreenState();
}

class _OwnerProfileScreenState extends State<OwnerProfileScreen> {
  final OwnerService _ownerService = OwnerService();
  final ProfileService _profileService = ProfileService();
  final TextEditingController _bioController = TextEditingController();
  Map<String, dynamic> _profile = {};
  Map<String, dynamic> _verification = {};
  String _city = '';
  int _listingsTotal = 0;
  int _listingsWithProof = 0;
  int _unrepliedReviews = 0;
  bool _isLoading = true;
  bool _isSavingBio = false;
  bool _isUploading = false;
  String? _errorMessage;
  String? _bioMessage;
  bool _bioIsError = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _bioController.dispose();
    super.dispose();
  }

  Future<void> _load({bool showSkeleton = true}) async {
    if (showSkeleton) setState(() => _isLoading = true);
    try {
      final results = await Future.wait([
        _profileService.getMyProfile(),
        _ownerService.getVerification(),
        _ownerService.getMyListings(limit: 50),
        _ownerService.getStats(),
      ]);
      if (!mounted) return;
      final listings = results[2] as OwnerListingsPage;
      setState(() {
        _profile = results[0] as Map<String, dynamic>;
        _verification = results[1] as Map<String, dynamic>;
        _listingsTotal = listings.page.total;
        _listingsWithProof = listings.page.items.where((listing) => listing.proofName != null).length;
        _city = listings.page.items.map((listing) => listing.city).where((city) => city.isNotEmpty).firstOrNull ?? '';
        _unrepliedReviews = ((results[3] as Map)['unrepliedReviews'] ?? 0) as int;
        _bioController.text = _profile['bio']?.toString() ?? '';
        _errorMessage = null;
      });
    } on ApiException catch (error) {
      if (mounted) setState(() => _errorMessage = error.message);
    }
    if (mounted) setState(() => _isLoading = false);
  }

  // PUT /users/me needs the name and phone too, so we send them back unchanged
  Future<Map<String, dynamic>> _saveProfile({String? bio, String? contactHours}) {
    return _profileService.updateProfile({
      'fullName': _profile['fullName'],
      'phone': _profile['phone'],
      'bio': bio ?? _profile['bio'] ?? '',
      'contactHours': contactHours ?? _profile['contactHours'] ?? '',
    });
  }

  Future<void> _saveBio() async {
    final bio = _bioController.text.trim();
    if (bio.length > 300) {
      setState(() {
        _bioIsError = true;
        _bioMessage = 'Keep it under 300 characters';
      });
      return;
    }
    setState(() {
      _isSavingBio = true;
      _bioMessage = null;
    });
    try {
      final profile = await _saveProfile(bio: bio);
      if (mounted) {
        setState(() {
          _profile = profile;
          _bioIsError = false;
          _bioMessage = 'Saved. Students see it on your listings.';
        });
      }
    } on ApiException catch (error) {
      if (mounted) {
        setState(() {
          _bioIsError = true;
          _bioMessage = error.message;
        });
      }
    }
    if (mounted) setState(() => _isSavingBio = false);
  }

  Future<void> _uploadProof() async {
    final picked = await ImagePicker().pickImage(source: ImageSource.gallery);
    if (picked == null) return;
    final name = picked.name.toLowerCase();
    if (!name.endsWith('.jpg') && !name.endsWith('.jpeg') && !name.endsWith('.png')) {
      _showMessage('Choose a JPG or PNG photo of the document.');
      return;
    }
    if (await picked.length() > 5 * 1024 * 1024) {
      _showMessage('The document must be 5 MB or less.');
      return;
    }
    setState(() => _isUploading = true);
    try {
      final verification = await _ownerService.uploadVerification(picked);
      if (mounted) setState(() => _verification = verification);
      _showMessage('Sent. An admin will review your document.');
    } on ApiException catch (error) {
      _showMessage(error.message);
    }
    if (mounted) setState(() => _isUploading = false);
  }

  Future<void> _editContactHours() async {
    final controller = TextEditingController(text: _profile['contactHours']?.toString() ?? '');
    final hours = await showDialog<String>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Contact preferences'),
        content: TextField(controller: controller, maxLength: 100, decoration: const InputDecoration(hintText: 'For example: weekdays 9am to 5pm')),
        actions: [
          TextButton(onPressed: () => Navigator.of(context).pop(), child: const Text('Cancel')),
          TextButton(onPressed: () => Navigator.of(context).pop(controller.text.trim()), child: const Text('Save')),
        ],
      ),
    );
    controller.dispose();
    if (hours == null) return;
    try {
      final profile = await _saveProfile(contactHours: hours);
      if (mounted) setState(() => _profile = profile);
    } on ApiException catch (error) {
      _showMessage(error.message);
    }
  }

  Future<void> _confirmLogout() async {
    final shouldLogout = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Log out?'),
        content: const Text('You will need to log in again to manage your listings.'),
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

  void _showMessage(String text) {
    if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(text)));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(body: SafeArea(child: _buildBody()));
  }

  Widget _buildBody() {
    if (_isLoading) {
      return ListView(padding: const EdgeInsets.all(20), children: const [
        LoadingSkeleton(height: 80, radius: 16),
        SizedBox(height: 16),
        LoadingSkeleton(height: 190, radius: 16),
        SizedBox(height: 16),
        LoadingSkeleton(height: 150, radius: 16),
      ]);
    }
    if (_errorMessage != null) return ErrorRetry(message: _errorMessage!, onRetry: _load);

    final name = _profile['fullName']?.toString() ?? '';
    final status = _verification['status']?.toString() ?? 'unverified';
    final info = ['Property owner', if (_city.isNotEmpty) _city, _listingsTotal == 1 ? '1 listing' : '$_listingsTotal listings'].join(' · ');
    final contactHours = _profile['contactHours']?.toString() ?? '';

    return RefreshIndicator(
      color: AppColors.ink,
      onRefresh: () => _load(showSkeleton: false),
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
              CircleAvatar(radius: 32, backgroundColor: AppColors.ink, child: Text(initialsOf(name), style: AppText.heading.copyWith(color: AppColors.white))),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(name, style: AppText.headingLarge),
                    const SizedBox(height: 2),
                    Text(info, style: AppText.caption),
                    if (status == 'approved') ...[const SizedBox(height: 8), const StatusPill(text: 'Verified owner', tone: PillTone.green, icon: Icons.check)],
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),
          VerificationCard(
            hasPhone: (_profile['phone']?.toString() ?? '').isNotEmpty,
            status: status,
            note: _verification['note']?.toString() ?? '',
            listingsWithProof: _listingsWithProof,
            listingsTotal: _listingsTotal,
            isUploading: _isUploading,
            onUpload: _uploadProof,
          ),
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: AppColors.line)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('About you', style: AppText.heading),
                Text('Shown on your listings', style: AppText.caption),
                const SizedBox(height: 12),
                AppTextField(label: '', controller: _bioController, hint: 'Tell students a little about you', maxLines: 4),
                const SizedBox(height: 12),
                if (_bioMessage != null) ...[AlertBox(message: _bioMessage!, isError: _bioIsError), const SizedBox(height: 12)],
                PrimaryButton(text: 'Save', isLoading: _isSavingBio, onPressed: _saveBio),
              ],
            ),
          ),
          const SizedBox(height: 16),
          _menuCard([
            MenuRow(icon: Icons.chat_bubble_outline, text: contactHours.isEmpty ? 'Contact preferences · Inquiries in UniStay only' : 'Contact preferences · $contactHours', onTap: _editContactHours),
            MenuRow(
              icon: Icons.star_outline,
              text: _unrepliedReviews == 0 ? 'Reviews & replies' : 'Reviews & replies · $_unrepliedReviews ${_unrepliedReviews == 1 ? 'needs' : 'need'} a reply',
              onTap: () => context.push('/owner/reviews'),
            ),
            // TODO: open a help page when it is built
            MenuRow(icon: Icons.help_outline, text: 'Help & support', onTap: () => _showMessage('Help & support is coming soon.')),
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
