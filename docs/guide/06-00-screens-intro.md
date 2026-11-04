# 6. The screens

This chapter has one section per screen, in storyboard order:

| Section | Screen | Main files |
|---|---|---|
| 6.1 | 01 Landing page | `pages/landing/*`, `DormCard` |
| 6.2 | 02 Register | `Register`, `RoleToggle`, `GenderPicker`, `validateRegister`, `AuthSidePanel` |
| 6.3 | 03 Email verification | `VerifyEmail`, `ResendEmail`, `VerifySteps`, `CenteredAuthLayout` |
| 6.4 | 04 Login + dashboards | `Login`, `LoginSidePanel`, `DashboardLayout`, `Sidebar`, `DashboardPlaceholder` |
| 6.5 | 05a Forgot password | `ForgotPassword` |
| 6.6 | 05b Reset password | `ResetPassword`, `PasswordRules` |
| 6.7 | 06 Search results | `SearchDorms`, `SearchResults`, `searchFilters`, `Filters`, `Pagination` |
| 6.8 | 07 Property details | `DormDetails` and its sections, `PhotoGallery`, `AmenitiesList` |
| 6.9 | 08 Notifications | `Notifications`, `NotificationItem`, `NotificationBell` |

Each section has the same parts:

1. **Files used** — every file of the screen and its job.
2. **Main user action, step by step** — what happens across the files when the user does the main thing on the screen.
3. **Important code** — the code with line-by-line explanations.
4. **States handled** — loading, error, empty, success.

Shared files (`Button`, `Input`, `useFetch`, services…) were explained in Chapter 5 and are only referenced here.
