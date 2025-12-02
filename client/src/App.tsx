import { Switch, Route, useLocation, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ComparisonProvider } from "@/contexts/ComparisonContext";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { useAuth } from "@/hooks/useAuth";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import ChatBot from "@/components/features/ChatBot";
import { setupGlobalErrorHandler } from "@/lib/globalErrorHandler";
import { lazy, Suspense, useEffect } from "react";
import { PWAInstallPrompt } from "@/components/shared/PWAInstallPrompt";
import { IOSInstallPrompt } from "@/components/features/PWAInstallPrompt";
import { OfflineIndicator } from "@/components/layout/OfflineIndicator";
import { BackToTop } from "@/components/layout/BackToTop";
import { EmailVerificationBanner } from "@/components/shared/EmailVerificationBanner";
import { AnnouncementBanner } from "@/components/features/AnnouncementBanner";
import { CompareFloatingButton } from "@/components/features/CompareFloatingButton";
import { MobileKeyboardContext, useMobileKeyboardProvider } from "@/hooks/useMobileKeyboard";
import { PageSkeleton, AuthLoadingSkeleton } from "@/components/shared/PageSkeleton";
import { ConnectionStatus } from "@/components/shared/ConnectionStatus";
import { AnimatePresence, motion } from "framer-motion";
import { GiftAnimationQueue } from "@/components/features/GiftAnimation";

// Redirect component for backwards compatibility
function RedirectToVtuTab({ tab }: { tab: string }) {
  const [, setLocation] = useLocation();
  useEffect(() => {
    setLocation(`/vtu?tab=${tab}`);
  }, [setLocation, tab]);
  return null;
}

const NotFound = lazy(() => import("@/pages/not-found"));
const Landing = lazy(() => import("@/pages/landing/index"));
const Home = lazy(() => import("@/pages/home"));
const ProductView = lazy(() => import("@/pages/product-view"));
const CreateProduct = lazy(() => import("@/pages/product-detail"));
const Messages = lazy(() => import("@/pages/messages"));
const Profile = lazy(() => import("@/pages/profile"));
const SellerDashboard = lazy(() => import("@/pages/seller-dashboard"));
const AdminPanel = lazy(() => import("@/pages/admin"));
const WalletPage = lazy(() => import("@/pages/wallet"));
const ReferralsPage = lazy(() => import("@/pages/referrals"));
const NotificationsPage = lazy(() => import("@/pages/notifications/index"));
const MyAdsPage = lazy(() => import("@/pages/my-ads"));
const GamesPage = lazy(() => import("@/pages/games"));
const SupportPage = lazy(() => import("@/pages/support"));
const AnnouncementsPage = lazy(() => import("@/pages/announcements/index"));
const CheckoutPage = lazy(() => import("@/pages/checkout"));
const ThePlugPage = lazy(() => import("@/pages/the-plug"));
const PostDetailPage = lazy(() => import("@/pages/post-detail"));
const PaymentCallbackPage = lazy(() => import("@/pages/payment-callback/index"));
const WishlistPage = lazy(() => import("@/pages/wishlist/index"));
const VtuPage = lazy(() => import("@/pages/vtu"));
const SettingsPage = lazy(() => import("@/pages/settings"));
const LegalPage = lazy(() => import("@/pages/legal/index"));
const KYCVerification = lazy(() => import("@/pages/kyc-verification"));
const StoriesPage = lazy(() => import("@/pages/stories"));
const ConfessionsPage = lazy(() => import("@/pages/confessions"));
const CommunitiesPage = lazy(() => import("@/pages/communities"));
const SecretMessagesPage = lazy(() => import("@/pages/secret-messages"));
const SendSecretPage = lazy(() => import("@/pages/secret-messages/SendSecretPage"));
const SecretHubPage = lazy(() => import("@/pages/secret-messages/SecretHubPage"));
const StudyMaterialsPage = lazy(() => import("@/pages/study-materials"));
const HostelsPage = lazy(() => import("@/pages/hostels"));
const VerifyEmailPage = lazy(() => import("@/pages/verify-email/index"));
const ResetPasswordPage = lazy(() => import("@/pages/reset-password/index"));
const ExplorePage = lazy(() => import("@/pages/explore/index"));
const StorePage = lazy(() => import("@/pages/store"));
const TokensPage = lazy(() => import("@/pages/tokens"));
const LibraryPage = lazy(() => import("@/pages/library"));
const LibraryBrowsePage = lazy(() => import("@/pages/library/browse"));
const LibraryNovelPage = lazy(() => import("@/pages/library/novel"));
const LibraryReaderPage = lazy(() => import("@/pages/library/read"));
const MyNovelsPage = lazy(() => import("@/pages/library/my-novels"));
const EntertainmentPage = lazy(() => import("@/pages/entertainment"));
const StudentVerificationPage = lazy(() => import("@/pages/verification/student-verification"));
const ComparePage = lazy(() => import("@/pages/compare"));
const FlashSalesPage = lazy(() => import("@/pages/flash-sales"));
const GiftCardsPage = lazy(() => import("@/pages/gift-cards"));
const CataloguePage = lazy(() => import("@/pages/catalogue"));

const pageTransitionVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

const pageTransitionSettings = {
  initial: "initial",
  animate: "animate",
  exit: "exit",
  variants: pageTransitionVariants,
  transition: { duration: 0.15, ease: "easeInOut" },
};

function PageLoadingSpinner() {
  return (
    <motion.div 
      className="min-h-screen w-full bg-background"
      {...pageTransitionSettings}
    >
      <PageSkeleton />
    </motion.div>
  );
}

function Router() {
  const { isAuthenticated, isLoading, isError, isEmailVerified, isAdmin } = useAuth();
  const [location] = useLocation();

  // Check if current path is a public route (secret messages, email verification, reset password, store, library, products, or catalogue)
  const isPublicSecretRoute = location === '/secret' || location.startsWith('/secret/');
  const isPublicSendRoute = location.startsWith('/send/');
  const isVerifyEmailRoute = location === '/verify-email' || location.startsWith('/verify-email');
  const isResetPasswordRoute = location === '/reset-password' || location.startsWith('/reset-password');
  const isPublicStoreRoute = location.startsWith('/store/');
  const isPublicLibraryRoute = (location === '/library' || location.startsWith('/library/')) && !location.startsWith('/library/my-novels');
  const isPublicProductRoute = location.match(/^\/products\/[^/]+$/) !== null && !location.includes('/new') && !location.includes('/edit');
  const isPublicCatalogueRoute = location.startsWith('/catalogue/');
  const isPublicRoute = isPublicSecretRoute || isPublicSendRoute || isVerifyEmailRoute || isResetPasswordRoute || isPublicStoreRoute || isPublicLibraryRoute || isPublicProductRoute || isPublicCatalogueRoute;

  // Show skeleton loading while checking authentication (but not for public routes)
  if (isLoading && !isPublicRoute) {
    return (
      <motion.div
        key="auth-loading"
        {...pageTransitionSettings}
      >
        <AuthLoadingSkeleton />
      </motion.div>
    );
  }

  // Handle email verification route - accessible without authentication
  if (isVerifyEmailRoute) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<PageLoadingSpinner />}>
          <VerifyEmailPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Handle reset password route - accessible without authentication
  if (isResetPasswordRoute) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<PageLoadingSpinner />}>
          <ResetPasswordPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Handle public store route - accessible without authentication
  if (isPublicStoreRoute) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<PageLoadingSpinner />}>
          <Switch>
            <Route path="/store/:subdomain" component={() => (
              <ErrorBoundary>
                <StorePage />
              </ErrorBoundary>
            )} />
            <Route component={() => (
              <ErrorBoundary>
                <NotFound />
              </ErrorBoundary>
            )} />
          </Switch>
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Handle public /send/:code route - accessible without authentication (guest access for secret messages)
  if (isPublicSendRoute) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<PageLoadingSpinner />}>
          <Switch>
            <Route path="/send/:code" component={() => (
              <ErrorBoundary>
                <SendSecretPage />
              </ErrorBoundary>
            )} />
            <Route component={() => (
              <ErrorBoundary>
                <NotFound />
              </ErrorBoundary>
            )} />
          </Switch>
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Handle public secret message route - accessible without authentication
  if (isPublicSecretRoute) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<PageLoadingSpinner />}>
          <Switch>
            <Route path="/secret" component={() => (
              <ErrorBoundary>
                <SecretHubPage />
              </ErrorBoundary>
            )} />
            <Route path="/secret/:code" component={() => (
              <ErrorBoundary>
                <SendSecretPage />
              </ErrorBoundary>
            )} />
            <Route component={() => (
              <ErrorBoundary>
                <NotFound />
              </ErrorBoundary>
            )} />
          </Switch>
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Handle public library route - accessible without authentication
  if (isPublicLibraryRoute) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<PageLoadingSpinner />}>
          <Switch>
            <Route path="/library" component={() => (
              <ErrorBoundary>
                <LibraryPage />
              </ErrorBoundary>
            )} />
            <Route path="/library/browse" component={() => (
              <ErrorBoundary>
                <LibraryBrowsePage />
              </ErrorBoundary>
            )} />
            <Route path="/library/novel/:id" component={() => (
              <ErrorBoundary>
                <LibraryNovelPage />
              </ErrorBoundary>
            )} />
            <Route path="/library/read/:chapterId" component={() => (
              <ErrorBoundary>
                <LibraryReaderPage />
              </ErrorBoundary>
            )} />
            <Route component={() => (
              <ErrorBoundary>
                <NotFound />
              </ErrorBoundary>
            )} />
          </Switch>
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Handle public product view route - accessible without authentication
  if (isPublicProductRoute) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<PageLoadingSpinner />}>
          <Switch>
            <Route path="/products/:id" component={() => (
              <ErrorBoundary>
                <ProductView />
              </ErrorBoundary>
            )} />
            <Route component={() => (
              <ErrorBoundary>
                <NotFound />
              </ErrorBoundary>
            )} />
          </Switch>
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Handle public seller catalogue route - accessible without authentication
  if (isPublicCatalogueRoute) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<PageLoadingSpinner />}>
          <Switch>
            <Route path="/catalogue/:sellerId" component={() => (
              <ErrorBoundary>
                <CataloguePage />
              </ErrorBoundary>
            )} />
            <Route component={() => (
              <ErrorBoundary>
                <NotFound />
              </ErrorBoundary>
            )} />
          </Switch>
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Show landing page for unauthenticated users or auth errors
  if (!isAuthenticated || isError) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<PageLoadingSpinner />}>
          <Landing />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Show authenticated app
  return (
    <>
      <AnnouncementBanner />
      <Header />
      <main className="pb-16 lg:pb-0">
        {/* Show email verification banner for non-admin users who haven't verified */}
        {!isEmailVerified && !isAdmin && (
          <div className="px-4 pt-2">
            <EmailVerificationBanner />
          </div>
        )}
        <AnimatePresence mode="wait">
          <Suspense fallback={<PageLoadingSpinner />}>
            <motion.div
              key={location}
              {...pageTransitionSettings}
            >
              <Switch>
            <Route path="/" component={() => (
              <ErrorBoundary>
                <Home />
              </ErrorBoundary>
            )} />
            <Route path="/products/new" component={() => (
              <ErrorBoundary>
                <CreateProduct />
              </ErrorBoundary>
            )} />
            <Route path="/products/:id" component={() => (
              <ErrorBoundary>
                <ProductView />
              </ErrorBoundary>
            )} />
            <Route path="/products/:id/edit" component={() => (
              <ErrorBoundary>
                <CreateProduct />
              </ErrorBoundary>
            )} />
            <Route path="/messages" component={() => (
              <ErrorBoundary>
                <Messages />
              </ErrorBoundary>
            )} />
            <Route path="/messages/:userId" component={() => (
              <ErrorBoundary>
                <Messages />
              </ErrorBoundary>
            )} />
            <Route path="/chat/:userId" component={() => (
              <ErrorBoundary>
                <Messages />
              </ErrorBoundary>
            )} />
            <Route path="/profile/:userId?" component={() => (
              <ErrorBoundary>
                <Profile />
              </ErrorBoundary>
            )} />
            <Route path="/seller/dashboard" component={() => (
              <ErrorBoundary>
                <SellerDashboard />
              </ErrorBoundary>
            )} />
            <Route path="/admin" component={() => (
              <ErrorBoundary>
                <AdminPanel />
              </ErrorBoundary>
            )} />
            <Route path="/wallet" component={() => (
              <ErrorBoundary>
                <WalletPage />
              </ErrorBoundary>
            )} />
            <Route path="/tokens" component={() => (
              <ErrorBoundary>
                <TokensPage />
              </ErrorBoundary>
            )} />
            <Route path="/gift-cards" component={() => (
              <ErrorBoundary>
                <GiftCardsPage />
              </ErrorBoundary>
            )} />
            <Route path="/referrals" component={() => (
              <ErrorBoundary>
                <ReferralsPage />
              </ErrorBoundary>
            )} />
            <Route path="/notifications" component={() => (
              <ErrorBoundary>
                <NotificationsPage />
              </ErrorBoundary>
            )} />
            <Route path="/my-ads" component={() => (
              <ErrorBoundary>
                <MyAdsPage />
              </ErrorBoundary>
            )} />
            <Route path="/games" component={() => (
              <ErrorBoundary>
                <GamesPage />
              </ErrorBoundary>
            )} />
            <Route path="/support" component={() => (
              <ErrorBoundary>
                <SupportPage />
              </ErrorBoundary>
            )} />
            <Route path="/announcements" component={() => (
              <ErrorBoundary>
                <AnnouncementsPage />
              </ErrorBoundary>
            )} />
            <Route path="/the-plug" component={() => (
              <ErrorBoundary>
                <ThePlugPage />
              </ErrorBoundary>
            )} />
            <Route path="/post/:postId" component={() => (
              <ErrorBoundary>
                <PostDetailPage />
              </ErrorBoundary>
            )} />
            <Route path="/checkout" component={() => <Redirect to="/" />} />
            <Route path="/payment/callback" component={() => (
              <ErrorBoundary>
                <PaymentCallbackPage />
              </ErrorBoundary>
            )} />
            <Route path="/wishlist" component={() => (
              <ErrorBoundary>
                <WishlistPage />
              </ErrorBoundary>
            )} />
            <Route path="/compare" component={() => (
              <ErrorBoundary>
                <ComparePage />
              </ErrorBoundary>
            )} />
            <Route path="/flash-sales" component={() => (
              <ErrorBoundary>
                <FlashSalesPage />
              </ErrorBoundary>
            )} />
            <Route path="/vtu" component={() => (
              <ErrorBoundary>
                <VtuPage />
              </ErrorBoundary>
            )} />
            {/* Redirects for backwards compatibility - reseller and rewards are now tabs in VTU */}
            <Route path="/reseller" component={() => <RedirectToVtuTab tab="reseller" />} />
            <Route path="/rewards" component={() => <RedirectToVtuTab tab="rewards" />} />
            <Route path="/settings" component={() => (
              <ErrorBoundary>
                <SettingsPage />
              </ErrorBoundary>
            )} />
            <Route path="/legal" component={() => (
              <ErrorBoundary>
                <LegalPage />
              </ErrorBoundary>
            )} />
            <Route path="/kyc" component={() => (
              <ErrorBoundary>
                <KYCVerification />
              </ErrorBoundary>
            )} />
            <Route path="/stories" component={() => (
              <ErrorBoundary>
                <StoriesPage />
              </ErrorBoundary>
            )} />
            <Route path="/confessions" component={() => (
              <ErrorBoundary>
                <ConfessionsPage />
              </ErrorBoundary>
            )} />
            <Route path="/communities" component={() => (
              <ErrorBoundary>
                <CommunitiesPage />
              </ErrorBoundary>
            )} />
            <Route path="/secret-messages" component={() => (
              <ErrorBoundary>
                <SecretMessagesPage />
              </ErrorBoundary>
            )} />
            <Route path="/study-materials" component={() => (
              <ErrorBoundary>
                <StudyMaterialsPage />
              </ErrorBoundary>
            )} />
            <Route path="/hostels" component={() => (
              <ErrorBoundary>
                <HostelsPage />
              </ErrorBoundary>
            )} />
            <Route path="/explore" component={() => (
              <ErrorBoundary>
                <ExplorePage />
              </ErrorBoundary>
            )} />
            <Route path="/library" component={() => (
              <ErrorBoundary>
                <LibraryPage />
              </ErrorBoundary>
            )} />
            <Route path="/library/browse" component={() => (
              <ErrorBoundary>
                <LibraryBrowsePage />
              </ErrorBoundary>
            )} />
            <Route path="/library/novel/:id" component={() => (
              <ErrorBoundary>
                <LibraryNovelPage />
              </ErrorBoundary>
            )} />
            <Route path="/library/read/:chapterId" component={() => (
              <ErrorBoundary>
                <LibraryReaderPage />
              </ErrorBoundary>
            )} />
            <Route path="/library/my-novels" component={() => (
              <ErrorBoundary>
                <MyNovelsPage />
              </ErrorBoundary>
            )} />
            <Route path="/entertainment/:slug?" component={() => (
              <ErrorBoundary>
                <EntertainmentPage />
              </ErrorBoundary>
            )} />
            <Route path="/verification/student" component={() => (
              <ErrorBoundary>
                <StudentVerificationPage />
              </ErrorBoundary>
            )} />
            <Route component={() => (
              <ErrorBoundary>
                <NotFound />
              </ErrorBoundary>
            )} />
              </Switch>
            </motion.div>
          </Suspense>
        </AnimatePresence>
      </main>
      <BottomNav />
    </>
  );
}

function App() {
  const mobileKeyboardValue = useMobileKeyboardProvider();

  useEffect(() => {
    setupGlobalErrorHandler();

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <ComparisonProvider>
            <MobileKeyboardContext.Provider value={mobileKeyboardValue}>
              <TooltipProvider>
                <OfflineIndicator />
                <Toaster />
                <GiftAnimationQueue />
                <Router />
                <ChatBot />
                <CompareFloatingButton />
                <BackToTop />
                <PWAInstallPrompt />
                <IOSInstallPrompt />
              </TooltipProvider>
            </MobileKeyboardContext.Provider>
          </ComparisonProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
