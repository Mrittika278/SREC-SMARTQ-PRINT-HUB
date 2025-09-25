import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  CreditCard,
  Smartphone,
  Wallet,
  Shield
} from "lucide-react";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedFile: File | null;
  selectedLocation: string;
  totalAmount?: number;
  orderId?: string;
}

export function PaymentModal({ 
  isOpen, 
  onClose, 
  selectedFile, 
  selectedLocation,
  totalAmount = 24,
  orderId 
}: PaymentModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);

  const createPaymentMutation = useMutation({
    mutationFn: async (paymentData: any) => {
      return apiRequest("POST", "/api/payments", paymentData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
    },
  });

  const updatePaymentStatusMutation = useMutation({
    mutationFn: async ({ paymentId, status, txnId }: { paymentId: string; status: string; txnId?: string }) => {
      return apiRequest("POST", `/api/payments/${paymentId}/status`, { status, txnId });
    },
  });

  const handlePayment = async (method: string) => {
    if (!orderId) {
      toast({
        title: "Error",
        description: "Order ID is missing.",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);
    
    try {
      // Create payment record
      const paymentResponse = await createPaymentMutation.mutateAsync({
        orderId,
        method,
        amount: totalAmount.toFixed(2),
      });

      const payment = await paymentResponse.json();

      if (method === 'wallet') {
        // Handle wallet payment
        const currentBalance = parseFloat(user?.walletBalance || '0');
        if (currentBalance < totalAmount) {
          toast({
            title: "Insufficient balance",
            description: "Please recharge your wallet or choose another payment method.",
            variant: "destructive"
          });
          setIsProcessing(false);
          return;
        }

        // Simulate wallet payment processing
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Update payment status
        await updatePaymentStatusMutation.mutateAsync({
          paymentId: payment.id,
          status: 'paid',
          txnId: `wallet_${Date.now()}`
        });

        // Update wallet balance
        const newBalance = (currentBalance - totalAmount).toFixed(2);
        await apiRequest("PATCH", "/api/wallet", { amount: newBalance });

        toast({
          title: "Payment successful!",
          description: "Your order has been added to the print queue."
        });

        onClose();
      } else {
        // Handle UPI payments (GPay, PhonePe, etc.)
        // In a real implementation, this would integrate with Razorpay
        
        // Simulate payment gateway processing
        toast({
          title: "Redirecting to payment gateway",
          description: `Opening ${method === 'gpay' ? 'Google Pay' : method === 'phonepe' ? 'PhonePe' : 'Paytm'}...`
        });

        await new Promise(resolve => setTimeout(resolve, 3000));

        // Simulate successful payment
        const txnId = `${method}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        await updatePaymentStatusMutation.mutateAsync({
          paymentId: payment.id,
          status: 'paid',
          txnId
        });

        toast({
          title: "Payment successful!",
          description: "Your order has been added to the print queue."
        });

        onClose();
      }
    } catch (error) {
      toast({
        title: "Payment failed",
        description: "Please try again or contact support.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const canPayWithWallet = () => {
    const balance = parseFloat(user?.walletBalance || '0');
    return balance >= totalAmount;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Payment</DialogTitle>
        </DialogHeader>

        <div className="mt-6">
          <div className="text-center mb-6">
            <div className="text-3xl font-bold text-primary mb-2" data-testid="payment-amount">
              ₹{totalAmount.toFixed(2)}
            </div>
            <p className="text-muted-foreground" data-testid="payment-file-info">
              {selectedFile?.name} • {selectedLocation}
            </p>
          </div>

          <div className="space-y-4 mb-6">
            <Card 
              className={`cursor-pointer transition-colors ${selectedPaymentMethod === 'gpay' ? 'border-primary bg-primary/5' : 'hover:border-primary/50 hover:bg-muted/50'}`}
              onClick={() => setSelectedPaymentMethod('gpay')}
              data-testid="payment-method-gpay"
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-center">
                  <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center mr-3">
                    <span className="text-white font-bold text-sm">G</span>
                  </div>
                  <span className="font-medium">Pay with Google Pay</span>
                </div>
              </CardContent>
            </Card>

            <Card 
              className={`cursor-pointer transition-colors ${selectedPaymentMethod === 'phonepe' ? 'border-primary bg-primary/5' : 'hover:border-primary/50 hover:bg-muted/50'}`}
              onClick={() => setSelectedPaymentMethod('phonepe')}
              data-testid="payment-method-phonepe"
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-center">
                  <Smartphone className="h-6 w-6 text-purple-600 mr-3" />
                  <span className="font-medium">Pay with PhonePe</span>
                </div>
              </CardContent>
            </Card>

            <Card 
              className={`cursor-pointer transition-colors ${selectedPaymentMethod === 'paytm' ? 'border-primary bg-primary/5' : 'hover:border-primary/50 hover:bg-muted/50'}`}
              onClick={() => setSelectedPaymentMethod('paytm')}
              data-testid="payment-method-paytm"
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-center">
                  <CreditCard className="h-6 w-6 text-blue-500 mr-3" />
                  <span className="font-medium">Pay with Paytm</span>
                </div>
              </CardContent>
            </Card>

            <Card 
              className={`cursor-pointer transition-colors ${
                !canPayWithWallet() 
                  ? 'opacity-50 cursor-not-allowed' 
                  : selectedPaymentMethod === 'wallet' 
                    ? 'border-primary bg-primary/5' 
                    : 'hover:border-primary/50 hover:bg-muted/50'
              }`}
              onClick={() => canPayWithWallet() && setSelectedPaymentMethod('wallet')}
              data-testid="payment-method-wallet"
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Wallet className="h-6 w-6 text-primary mr-3" />
                    <span className="font-medium">Pay from Wallet</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    (₹{user?.walletBalance || '0.00'} available)
                  </span>
                </div>
                {!canPayWithWallet() && (
                  <p className="text-xs text-red-600 mt-1">Insufficient balance</p>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="text-center mb-6">
            <div className="flex items-center justify-center text-xs text-muted-foreground mb-4">
              <Shield className="h-4 w-4 mr-1" />
              Secure payment powered by Razorpay
            </div>
            <Button 
              className="w-full" 
              disabled={!selectedPaymentMethod || isProcessing}
              onClick={() => handlePayment(selectedPaymentMethod)}
              data-testid="button-complete-payment"
            >
              {isProcessing 
                ? "Processing Payment..." 
                : selectedPaymentMethod 
                  ? `Pay ₹${totalAmount.toFixed(2)}` 
                  : "Select Payment Method"
              }
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
