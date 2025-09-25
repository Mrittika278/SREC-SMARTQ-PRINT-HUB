import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { PrintOptionsModal } from "@/components/print-options-modal";
import { PaymentModal } from "@/components/payment-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { 
  CloudUpload, 
  FileText, 
  Clock, 
  CheckCircle, 
  IndianRupee,
  BookOpen,
  Utensils,
  Settings,
  Lock,
  AlertTriangle
} from "lucide-react";

interface Order {
  id: string;
  fileName: string;
  location: string;
  pages: number;
  totalAmount: string;
  status: string;
  isConfidential: string;
  createdAt: string;
}

export default function FacultyDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string>("");
  const [isConfidential, setIsConfidential] = useState(false);
  const [showPrintOptions, setShowPrintOptions] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  const { data: orders = [], isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/stats/user"],
    select: (data: Order[]) => {
      const pending = data?.filter(o => o.status === 'pending').length || 0;
      const completed = data?.filter(o => o.status === 'completed').length || 0;
      const totalSpent = data?.reduce((sum, o) => sum + parseFloat(o.totalAmount || '0'), 0) || 0;
      return { pending, completed, totalSpent };
    }
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png', 'image/jpg'];
      
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid file type",
          description: "Please upload PDF, Word documents, or images only.",
          variant: "destructive"
        });
        return;
      }

      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast({
          title: "File too large",
          description: "Please upload files smaller than 10MB.",
          variant: "destructive"
        });
        return;
      }

      setSelectedFile(file);
      toast({
        title: "File selected",
        description: `${file.name} is ready for printing.`
      });
    }
  };

  const handleConfigure = () => {
    if (!selectedFile) {
      toast({
        title: "No file selected",
        description: "Please upload a document first.",
        variant: "destructive"
      });
      return;
    }

    if (!selectedLocation) {
      toast({
        title: "No location selected",
        description: "Please select a print location.",
        variant: "destructive"
      });
      return;
    }

    setShowPrintOptions(true);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'in_progress':
        return <Settings className="h-4 w-4" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-gray-100 text-gray-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatStatus = (status: string) => {
    switch (status) {
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      default:
        return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  const recentOrders = orders.slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Welcome, {user?.name}!
          </h1>
          <p className="text-muted-foreground">
            Faculty dashboard with confidential printing options for research papers and internal documents.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Clock className="h-6 w-6 text-gray-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Pending Orders</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-pending">
                    {stats?.pending || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-secondary/10 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-secondary" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Completed Orders</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-completed">
                    {stats?.completed || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <IndianRupee className="h-6 w-6 text-emerald-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Total Spent</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="stat-total-spent">
                    ₹{stats?.totalSpent?.toFixed(2) || '0.00'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Section */}
          <div className="lg:col-span-2 space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Upload Document</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* File Upload Area */}
                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                  {selectedFile ? (
                    <div>
                      <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                        <CheckCircle className="h-6 w-6 text-green-600" />
                      </div>
                      <p className="text-lg font-medium text-foreground mb-2">{selectedFile.name}</p>
                      <p className="text-sm text-muted-foreground mb-4">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                      <Button 
                        variant="outline" 
                        onClick={() => document.getElementById('fileUpload')?.click()}
                        data-testid="button-change-file"
                      >
                        Change File
                      </Button>
                    </div>
                  ) : (
                    <div>
                      <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4">
                        <CloudUpload className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <p className="text-lg font-medium text-foreground mb-2">Upload your document</p>
                      <p className="text-sm text-muted-foreground mb-4">
                        Supports PDF, Word documents, and Images
                      </p>
                      <Button 
                        onClick={() => document.getElementById('fileUpload')?.click()}
                        data-testid="button-upload-file"
                      >
                        <CloudUpload className="h-4 w-4 mr-2" />
                        Choose File
                      </Button>
                    </div>
                  )}
                  <input
                    type="file"
                    id="fileUpload"
                    className="hidden"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={handleFileUpload}
                    data-testid="input-file-upload"
                  />
                </div>

                {/* Confidential Print Option */}
                <Card className="border-orange-200 bg-orange-50/50">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Lock className="h-5 w-5 text-orange-600" />
                        <div>
                          <p className="font-medium text-foreground">Confidential Print Request</p>
                          <p className="text-sm text-muted-foreground">
                            Files will be automatically deleted after printing
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={isConfidential}
                        onCheckedChange={setIsConfidential}
                        data-testid="switch-confidential"
                      />
                    </div>
                    {isConfidential && (
                      <div className="mt-3 p-3 bg-orange-100 rounded-lg flex items-start space-x-2">
                        <AlertTriangle className="h-4 w-4 text-orange-600 mt-0.5" />
                        <div className="text-sm text-orange-800">
                          <p className="font-medium">Security Notice:</p>
                          <p>This document will be permanently deleted from our servers immediately after printing is completed. Use this for sensitive research papers, internal documents, or confidential materials.</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Print Location Selection */}
                <div>
                  <Label className="text-sm font-medium text-foreground mb-3 block">
                    Select Print Location
                  </Label>
                  <RadioGroup 
                    value={selectedLocation} 
                    onValueChange={setSelectedLocation}
                    className="grid grid-cols-2 gap-4"
                  >
                    <div>
                      <RadioGroupItem 
                        value="library" 
                        id="library" 
                        className="peer sr-only" 
                        data-testid="radio-location-library"
                      />
                      <Label
                        htmlFor="library"
                        className="flex items-center p-4 border border-border rounded-lg cursor-pointer hover:border-primary/50 transition-colors peer-checked:border-primary peer-checked:bg-primary/5"
                      >
                        <BookOpen className="h-5 w-5 text-primary mr-3" />
                        <div className="flex-1">
                          <div className="font-medium">Library</div>
                          <p className="text-sm text-muted-foreground">Ground Floor, Main Building</p>
                        </div>
                      </Label>
                    </div>

                    <div>
                      <RadioGroupItem 
                        value="foodcourt" 
                        id="foodcourt" 
                        className="peer sr-only"
                        data-testid="radio-location-foodcourt"
                      />
                      <Label
                        htmlFor="foodcourt"
                        className="flex items-center p-4 border border-border rounded-lg cursor-pointer hover:border-primary/50 transition-colors peer-checked:border-primary peer-checked:bg-primary/5"
                      >
                        <Utensils className="h-5 w-5 text-primary mr-3" />
                        <div className="flex-1">
                          <div className="font-medium">Food Court</div>
                          <p className="text-sm text-muted-foreground">First Floor, Student Center</p>
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-4">
                  <Button 
                    onClick={handleConfigure} 
                    className="flex-1"
                    data-testid="button-configure-print"
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Configure Print Options
                  </Button>
                  <Button variant="outline" data-testid="button-save-draft">
                    Save Draft
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Faculty Info Card */}
            <Card className="border-blue-200 bg-blue-50/50">
              <CardHeader>
                <CardTitle className="flex items-center text-blue-900">
                  <FileText className="h-5 w-5 mr-2" />
                  Faculty Print Guidelines
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-blue-800 space-y-2">
                <p>• Use confidential printing for sensitive research papers and internal documents</p>
                <p>• Files marked as confidential are automatically deleted after printing</p>
                <p>• Suitable for circulars, research papers, and administrative documents</p>
                <p>• Please do not use this system for exam papers or grade sheets</p>
                <p>• Contact IT support for bulk printing requirements</p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Orders Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Recent Orders</CardTitle>
              </CardHeader>
              <CardContent>
                {ordersLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-muted rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : recentOrders.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No orders yet</p>
                    <p className="text-sm text-muted-foreground">Upload a document to get started</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentOrders.map((order) => (
                      <div 
                        key={order.id} 
                        className="p-3 bg-muted/50 rounded-lg"
                        data-testid={`order-${order.id}`}
                      >
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-sm font-medium text-foreground">{order.fileName}</p>
                            {order.isConfidential === 'true' && (
                              <Badge className="bg-orange-100 text-orange-800 text-xs">
                                <Lock className="h-3 w-3 mr-1" />
                                Confidential
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {order.location.charAt(0).toUpperCase() + order.location.slice(1)} • {order.pages} pages
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <Badge 
                              className={`text-xs ${getStatusColor(order.status)}`}
                              data-testid={`status-${order.id}`}
                            >
                              {getStatusIcon(order.status)}
                              <span className="ml-1">{formatStatus(order.status)}</span>
                            </Badge>
                            <div className="text-sm font-semibold text-foreground">
                              ₹{order.totalAmount}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}

                    <Button 
                      variant="link" 
                      className="w-full text-primary hover:text-emerald-600"
                      data-testid="button-view-all-orders"
                    >
                      View All Orders →
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Modals */}
      <PrintOptionsModal
        isOpen={showPrintOptions}
        onClose={() => setShowPrintOptions(false)}
        onProceedToPayment={() => {
          setShowPrintOptions(false);
          setShowPayment(true);
        }}
        selectedFile={selectedFile}
        selectedLocation={selectedLocation}
        isConfidential={isConfidential}
      />

      <PaymentModal
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        selectedFile={selectedFile}
        selectedLocation={selectedLocation}
      />
    </div>
  );
}
