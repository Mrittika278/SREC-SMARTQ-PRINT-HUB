import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  FileText, 
  CreditCard,
  Crop,
  Image as ImageIcon,
  File,
  Copy,
  Palette,
  Diff
} from "lucide-react";

interface PrintOptions {
  orientation: string;
  sides: string;
  color: string;
  paperSize: string;
  pageRange: string;
  binding: boolean;
}

interface Rate {
  bwRate: string;
  colorRate: string;
  bindingRate: string;
  posterRate: string;
}

interface PrintOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToPayment: () => void;
  selectedFile: File | null;
  selectedLocation: string;
  isConfidential?: boolean;
}

export function PrintOptionsModal({ 
  isOpen, 
  onClose, 
  onProceedToPayment, 
  selectedFile, 
  selectedLocation,
  isConfidential = false 
}: PrintOptionsModalProps) {
  const { toast } = useToast();
  const [printOptions, setPrintOptions] = useState<PrintOptions>({
    orientation: 'portrait',
    sides: 'single',
    color: 'bw',
    paperSize: 'a4',
    pageRange: 'all',
    binding: false,
  });
  const [customPageRange, setCustomPageRange] = useState('');
  const [estimatedPages, setEstimatedPages] = useState(8); // Mock page count

  const { data: rates } = useQuery<Rate>({
    queryKey: ["/api/rates", selectedLocation],
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Upload failed');
      return response.json();
    },
  });

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      return apiRequest("POST", "/api/orders", orderData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Order created",
        description: "Your print order has been created successfully."
      });
      onProceedToPayment();
    },
    onError: () => {
      toast({
        title: "Order failed",
        description: "Failed to create print order.",
        variant: "destructive"
      });
    }
  });

  const calculateTotal = () => {
    if (!rates) return 0;
    
    const baseRate = printOptions.color === 'bw' ? parseFloat(rates.bwRate) : parseFloat(rates.colorRate);
    const pageMultiplier = printOptions.sides === 'double' ? 0.5 : 1;
    const bindingCost = printOptions.binding ? parseFloat(rates.bindingRate) : 0;
    
    const totalPages = estimatedPages * pageMultiplier;
    const printCost = totalPages * baseRate;
    
    return printCost + bindingCost;
  };

  const handleProceedToPayment = async () => {
    if (!selectedFile || !selectedLocation) {
      toast({
        title: "Missing information",
        description: "Please select a file and location.",
        variant: "destructive"
      });
      return;
    }

    try {
      // Upload file first
      const uploadResult = await uploadMutation.mutateAsync(selectedFile);
      
      // Create order
      const orderData = {
        fileName: selectedFile.name,
        fileUrl: uploadResult.fileUrl,
        location: selectedLocation,
        pages: estimatedPages,
        totalAmount: calculateTotal().toFixed(2),
        printOptions: {
          ...printOptions,
          customPageRange: printOptions.pageRange === 'range' ? customPageRange : null,
        },
        isConfidential: isConfidential ? 'true' : 'false',
      };

      await createOrderMutation.mutateAsync(orderData);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process order.",
        variant: "destructive"
      });
    }
  };

  if (!rates) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Print Options</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
          {/* Print Settings */}
          <div className="space-y-6">
            <div>
              <Label className="text-sm font-medium mb-3 block">Page Layout</Label>
              <RadioGroup 
                value={printOptions.orientation} 
                onValueChange={(value) => setPrintOptions({ ...printOptions, orientation: value })}
                className="grid grid-cols-2 gap-3"
              >
                <div>
                  <RadioGroupItem 
                    value="portrait" 
                    id="portrait" 
                    className="peer sr-only"
                    data-testid="radio-orientation-portrait"
                  />
                  <Label
                    htmlFor="portrait"
                    className="flex items-center p-3 border border-border rounded-lg cursor-pointer hover:border-primary/50 peer-checked:border-primary peer-checked:bg-primary/5"
                  >
                    <Crop className="h-5 w-5 text-primary mr-3" />
                    <span>Crop</span>
                  </Label>
                </div>

                <div>
                  <RadioGroupItem 
                    value="landscape" 
                    id="landscape" 
                    className="peer sr-only"
                    data-testid="radio-orientation-landscape"
                  />
                  <Label
                    htmlFor="landscape"
                    className="flex items-center p-3 border border-border rounded-lg cursor-pointer hover:border-primary/50 peer-checked:border-primary peer-checked:bg-primary/5"
                  >
                    <ImageIcon className="h-5 w-5 text-muted-foreground mr-3" />
                    <span>Landscape</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-sm font-medium mb-3 block">Print Sides</Label>
              <RadioGroup 
                value={printOptions.sides} 
                onValueChange={(value) => setPrintOptions({ ...printOptions, sides: value })}
                className="grid grid-cols-2 gap-3"
              >
                <div>
                  <RadioGroupItem 
                    value="single" 
                    id="single" 
                    className="peer sr-only"
                    data-testid="radio-sides-single"
                  />
                  <Label
                    htmlFor="single"
                    className="flex items-center p-3 border border-border rounded-lg cursor-pointer hover:border-primary/50 peer-checked:border-primary peer-checked:bg-primary/5"
                  >
                    <File className="h-5 w-5 text-primary mr-3" />
                    <span>Single Sided</span>
                  </Label>
                </div>

                <div>
                  <RadioGroupItem 
                    value="double" 
                    id="double" 
                    className="peer sr-only"
                    data-testid="radio-sides-double"
                  />
                  <Label
                    htmlFor="double"
                    className="flex items-center p-3 border border-border rounded-lg cursor-pointer hover:border-primary/50 peer-checked:border-primary peer-checked:bg-primary/5"
                  >
                    <Copy className="h-5 w-5 text-muted-foreground mr-3" />
                    <span>Double Sided</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-sm font-medium mb-3 block">Color Options</Label>
              <RadioGroup 
                value={printOptions.color} 
                onValueChange={(value) => setPrintOptions({ ...printOptions, color: value })}
                className="grid grid-cols-2 gap-3"
              >
                <div>
                  <RadioGroupItem 
                    value="bw" 
                    id="bw" 
                    className="peer sr-only"
                    data-testid="radio-color-bw"
                  />
                  <Label
                    htmlFor="bw"
                    className="flex items-center p-3 border border-border rounded-lg cursor-pointer hover:border-primary/50 peer-checked:border-primary peer-checked:bg-primary/5"
                  >
                    <Diff className="h-5 w-5 text-primary mr-3" />
                    <div className="flex-1">
                      <span>Black & White</span>
                      <div className="text-xs text-muted-foreground">₹{rates.bwRate} per page</div>
                    </div>
                  </Label>
                </div>

                <div>
                  <RadioGroupItem 
                    value="color" 
                    id="color" 
                    className="peer sr-only"
                    data-testid="radio-color-color"
                  />
                  <Label
                    htmlFor="color"
                    className="flex items-center p-3 border border-border rounded-lg cursor-pointer hover:border-primary/50 peer-checked:border-primary peer-checked:bg-primary/5"
                  >
                    <Palette className="h-5 w-5 text-muted-foreground mr-3" />
                    <div className="flex-1">
                      <span>Color</span>
                      <div className="text-xs text-muted-foreground">₹{rates.colorRate} per page</div>
                    </div>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label htmlFor="paper-size" className="text-sm font-medium mb-3 block">Paper Size</Label>
              <Select 
                value={printOptions.paperSize} 
                onValueChange={(value) => setPrintOptions({ ...printOptions, paperSize: value })}
              >
                <SelectTrigger data-testid="select-paper-size">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="a4">A4 (210 × 297 mm)</SelectItem>
                  <SelectItem value="a3">A3 (297 × 420 mm)</SelectItem>
                  <SelectItem value="letter">Letter (8.5 × 11 in)</SelectItem>
                  <SelectItem value="legal">Legal (8.5 × 14 in)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium mb-3 block">Page Range</Label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem 
                    value="all" 
                    id="pages-all"
                    checked={printOptions.pageRange === 'all'}
                    onClick={() => setPrintOptions({ ...printOptions, pageRange: 'all' })}
                    data-testid="radio-pages-all"
                  />
                  <Label htmlFor="pages-all">All pages</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem 
                    value="range" 
                    id="pages-range"
                    checked={printOptions.pageRange === 'range'}
                    onClick={() => setPrintOptions({ ...printOptions, pageRange: 'range' })}
                    data-testid="radio-pages-range"
                  />
                  <Label htmlFor="pages-range">Page range:</Label>
                  <Input 
                    placeholder="e.g. 1-5, 8, 11-13" 
                    value={customPageRange}
                    onChange={(e) => setCustomPageRange(e.target.value)}
                    className="flex-1"
                    disabled={printOptions.pageRange !== 'range'}
                    data-testid="input-page-range"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox 
                id="binding"
                checked={printOptions.binding}
                onCheckedChange={(checked) => setPrintOptions({ ...printOptions, binding: checked as boolean })}
                data-testid="checkbox-binding"
              />
              <Label htmlFor="binding" className="text-sm font-medium">
                Binding Required
              </Label>
              <span className="ml-auto text-sm text-muted-foreground">+₹{rates.bindingRate}</span>
            </div>
          </div>

          {/* Print Preview */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-4">Print Preview</h3>
            <div className="border border-border rounded-lg p-4 bg-gray-50 min-h-[400px] flex items-center justify-center">
              <div className="bg-white shadow-md w-48 h-64 flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-2" />
                  <p className="text-sm">{selectedFile?.name || "Document Preview"}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {estimatedPages} pages • {printOptions.color === 'bw' ? 'B&W' : 'Color'}
                  </p>
                </div>
              </div>
            </div>

            <Card className="mt-4">
              <CardContent className="p-4">
                <h4 className="font-medium text-foreground mb-2">Cost Breakdown</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>
                      Pages ({estimatedPages} × ₹{printOptions.color === 'bw' ? rates.bwRate : rates.colorRate})
                      {printOptions.sides === 'double' && ' ÷ 2'}
                    </span>
                    <span>₹{(estimatedPages * parseFloat(printOptions.color === 'bw' ? rates.bwRate : rates.colorRate) * (printOptions.sides === 'double' ? 0.5 : 1)).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Binding</span>
                    <span>₹{printOptions.binding ? rates.bindingRate : '0.00'}</span>
                  </div>
                  <hr className="border-border my-2" />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span className="text-primary" data-testid="total-cost">₹{calculateTotal().toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-border">
          <Button variant="outline" onClick={onClose} data-testid="button-cancel-print-options">
            Cancel
          </Button>
          <Button 
            onClick={handleProceedToPayment}
            disabled={uploadMutation.isPending || createOrderMutation.isPending}
            data-testid="button-proceed-to-payment"
          >
            <CreditCard className="h-4 w-4 mr-2" />
            {uploadMutation.isPending || createOrderMutation.isPending ? "Processing..." : "Proceed to Payment"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
