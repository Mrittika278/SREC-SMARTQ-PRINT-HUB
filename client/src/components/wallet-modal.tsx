import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Wallet,
  Plus,
  CreditCard,
  Smartphone,
  Shield,
  IndianRupee
} from "lucide-react";

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function WalletModal({ isOpen, onClose }: WalletModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [rechargeAmount, setRechargeAmount] = useState<string>("");
  const [selectedMethod, setSelectedMethod] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);

  const updateWalletMutation = useMutation({
    mutationFn: async (newBalance: string) => {
      return apiRequest("PATCH", "/api/wallet", { amount: newBalance });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({
        title: "Wallet recharged successfully!",
        description: `₹${rechargeAmount} has been added to your wallet.`
      });
      onClose();
      setRechargeAmount("");
      setSelectedMethod("");
    },
    onError: () => {
      toast({
        title: "Recharge failed",
        description: "Please try again or contact support.",
        variant: "destructive"
      });
    }
  });

  const quickAmounts = [50, 100, 200, 500, 1000];

  const handleQuickRecharge = (amount: number) => {
    setRechargeAmount(amount.toString());
  };

  const handleRecharge = async () => {
    const amount = parseFloat(rechargeAmount);
    
    if (!amount || amount <= 0) {
      toast({
        title: "Invalid amount",
        description: "Please enter a valid amount to recharge.",
        variant: "destructive"
      });
      return;
    }

    if (amount < 10) {
      toast({
        title: "Minimum recharge amount",
        description: "Minimum recharge amount is ₹10.",
        variant: "destructive"
      });
      return;
    }

    if (amount > 10000) {
      toast({
        title: "Maximum recharge limit",
        description: "Maximum recharge amount is ₹10,000.",
        variant: "destructive"
      });
      return;
    }

    if (!selectedMethod) {
      toast({
        title: "Select payment method",
        description: "Please select a payment method to proceed.",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Simulate payment processing
      toast({
        title: "Processing payment",
        description: `Redirecting to ${selectedMethod === 'gpay' ? 'Google Pay' : selectedMethod === 'phonepe' ? 'PhonePe' : 'Paytm'}...`
      });

      // Simulate payment gateway delay
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Calculate new balance
      const currentBalance = parseFloat(user?.walletBalance || '0');
      const newBalance = (currentBalance + amount).toFixed(2);

      // Update wallet balance
      await updateWalletMutation.mutateAsync(newBalance);
    } catch (error) {
      toast({
        title: "Recharge failed",
        description: "Please try again or contact support.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Wallet className="h-5 w-5 mr-2" />
            Wallet Recharge
          </DialogTitle>
        </DialogHeader>

        <div className="mt-6">
          {/* Current Balance */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Current Balance</p>
                <div className="text-2xl font-bold text-primary flex items-center justify-center" data-testid="current-wallet-balance">
                  <IndianRupee className="h-5 w-5 mr-1" />
                  {user?.walletBalance || '0.00'}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Recharge Amounts */}
          <div className="mb-6">
            <Label className="text-sm font-medium mb-3 block">Quick Recharge</Label>
            <div className="grid grid-cols-5 gap-2">
              {quickAmounts.map((amount) => (
                <Button
                  key={amount}
                  variant={rechargeAmount === amount.toString() ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleQuickRecharge(amount)}
                  className="text-xs"
                  data-testid={`quick-amount-${amount}`}
                >
                  ₹{amount}
                </Button>
              ))}
            </div>
          </div>

          {/* Custom Amount */}
          <div className="mb-6">
            <Label htmlFor="recharge-amount" className="text-sm font-medium mb-2 block">
              Or enter custom amount
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                ₹
              </span>
              <Input
                id="recharge-amount"
                type="number"
                placeholder="Enter amount"
                value={rechargeAmount}
                onChange={(e) => setRechargeAmount(e.target.value)}
                className="pl-8"
                min="10"
                max="10000"
                data-testid="input-recharge-amount"
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Minimum: ₹10 • Maximum: ₹10,000
            </p>
          </div>

          {/* Payment Methods */}
          <div className="mb-6">
            <Label className="text-sm font-medium mb-3 block">Select Payment Method</Label>
            <div className="space-y-3">
              <Card 
                className={`cursor-pointer transition-colors ${selectedMethod === 'gpay' ? 'border-primary bg-primary/5' : 'hover:border-primary/50'}`}
                onClick={() => setSelectedMethod('gpay')}
                data-testid="recharge-method-gpay"
              >
                <CardContent className="p-3">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center mr-3">
                      <span className="text-white font-bold text-sm">G</span>
                    </div>
                    <span className="font-medium">Google Pay</span>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className={`cursor-pointer transition-colors ${selectedMethod === 'phonepe' ? 'border-primary bg-primary/5' : 'hover:border-primary/50'}`}
                onClick={() => setSelectedMethod('phonepe')}
                data-testid="recharge-method-phonepe"
              >
                <CardContent className="p-3">
                  <div className="flex items-center">
                    <Smartphone className="h-6 w-6 text-purple-600 mr-3" />
                    <span className="font-medium">PhonePe</span>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className={`cursor-pointer transition-colors ${selectedMethod === 'paytm' ? 'border-primary bg-primary/5' : 'hover:border-primary/50'}`}
                onClick={() => setSelectedMethod('paytm')}
                data-testid="recharge-method-paytm"
              >
                <CardContent className="p-3">
                  <div className="flex items-center">
                    <CreditCard className="h-6 w-6 text-blue-500 mr-3" />
                    <span className="font-medium">Paytm</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Security Notice */}
          <div className="text-center mb-6">
            <div className="flex items-center justify-center text-xs text-muted-foreground mb-4">
              <Shield className="h-4 w-4 mr-1" />
              Secure payment powered by Razorpay
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <Button 
              variant="outline" 
              onClick={onClose} 
              className="flex-1"
              data-testid="button-cancel-recharge"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleRecharge}
              disabled={!rechargeAmount || !selectedMethod || isProcessing}
              className="flex-1"
              data-testid="button-proceed-recharge"
            >
              <Plus className="h-4 w-4 mr-2" />
              {isProcessing ? "Processing..." : `Recharge ₹${rechargeAmount || '0'}`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
