import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { WalletModal } from "@/components/wallet-modal";
import { useState } from "react";
import { Printer, Wallet, Languages, LogOut } from "lucide-react";

export function Navigation() {
  const { user, logoutMutation } = useAuth();
  const [showWallet, setShowWallet] = useState(false);
  const [language, setLanguage] = useState('EN');

  const toggleLanguage = () => {
    setLanguage(language === 'EN' ? 'TA' : 'EN');
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <>
      <nav className="bg-card shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <div className="h-8 w-8 bg-primary rounded-full flex items-center justify-center">
                  <Printer className="h-4 w-4 text-white" />
                </div>
                <span className="ml-2 text-xl font-semibold text-foreground">SREC SMARTQ</span>
                {user?.role && (
                  <span className="ml-2 text-sm text-muted-foreground">
                    | {user.role === 'library_operator' ? 'Library Operator' : 
                        user.role === 'foodcourt_operator' ? 'Food Court Operator' :
                        user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                  </span>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Wallet for students and faculty */}
              {(user?.role === 'student' || user?.role === 'faculty') && (
                <div className="flex items-center space-x-2">
                  <Wallet className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium" data-testid="wallet-balance">
                    ₹{user.walletBalance || '0.00'}
                  </span>
                  <Button 
                    variant="link" 
                    size="sm" 
                    className="text-primary hover:text-emerald-600 font-medium p-0"
                    onClick={() => setShowWallet(true)}
                    data-testid="button-recharge-wallet"
                  >
                    Recharge
                  </Button>
                </div>
              )}
              
              {/* Language Toggle */}
              <Button 
                variant="ghost" 
                size="sm"
                onClick={toggleLanguage}
                data-testid="button-toggle-language"
              >
                <Languages className="h-4 w-4 mr-1" />
                {language}
              </Button>
              
              {/* User Info */}
              <div className="flex items-center space-x-2">
                <img 
                  className="h-8 w-8 rounded-full" 
                  src={`https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100`}
                  alt="Profile"
                  data-testid="user-avatar"
                />
                <span className="text-sm font-medium" data-testid="user-name">
                  {user?.name}
                </span>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={handleLogout}
                  disabled={logoutMutation.isPending}
                  data-testid="button-logout"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <WalletModal
        isOpen={showWallet}
        onClose={() => setShowWallet(false)}
      />
    </>
  );
}
