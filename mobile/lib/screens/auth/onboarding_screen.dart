import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/secondary_button.dart';
import '../../core/widgets/unistay_logo.dart';
import '../../providers/auth_provider.dart';
import 'onboarding_page.dart';

// M02. Three swipeable pages. Any way out of this screen saves "onboarding seen".
class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key});

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  static const _pages = [
    OnboardingPageData(
      image: 'assets/images/onboarding_1.jpg',
      title: 'Every cost, upfront.',
      text: 'See rent, generator, electricity, water and transport before you call any owner.',
    ),
    OnboardingPageData(
      image: 'assets/images/onboarding_2.jpg',
      title: 'Homes near your campus.',
      text: 'Search by university and see the walk or van time.',
    ),
    OnboardingPageData(
      image: 'assets/images/onboarding_3.jpg',
      title: 'Talk to verified owners.',
      text: 'Send inquiries and get replies in one inbox.',
    ),
  ];

  final PageController _pageController = PageController();
  int _currentPage = 0;

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  // Remember that onboarding was seen, then open the chosen page
  Future<void> _leaveTo(String path) async {
    await context.read<AuthProvider>().markOnboardingSeen();
    if (!mounted) return;
    context.push(path);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 12, 20, 16),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const UniStayLogo(size: 26),
                  TextButton(
                    onPressed: () => _leaveTo('/login'),
                    style: TextButton.styleFrom(minimumSize: const Size(44, 44)),
                    child: Text('Skip', style: AppText.body.copyWith(color: AppColors.muted)),
                  ),
                ],
              ),
            ),
            Expanded(
              child: PageView.builder(
                controller: _pageController,
                itemCount: _pages.length,
                onPageChanged: (index) => setState(() => _currentPage = index),
                itemBuilder: (context, index) => OnboardingPage(
                  data: _pages[index],
                  index: index,
                  total: _pages.length,
                  showCostCard: index == 0,
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 16),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: List.generate(_pages.length, (index) {
                  final isActive = index == _currentPage;
                  return AnimatedContainer(
                    duration: const Duration(milliseconds: 200),
                    margin: const EdgeInsets.symmetric(horizontal: 3),
                    width: isActive ? 24 : 6,
                    height: 6,
                    decoration: BoxDecoration(
                      color: isActive ? AppColors.ink : AppColors.line,
                      borderRadius: BorderRadius.circular(3),
                    ),
                  );
                }),
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
              child: Column(
                children: [
                  PrimaryButton(text: 'Create account', onPressed: () => _leaveTo('/register')),
                  const SizedBox(height: 10),
                  SecondaryButton(text: 'Log in', onPressed: () => _leaveTo('/login')),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
