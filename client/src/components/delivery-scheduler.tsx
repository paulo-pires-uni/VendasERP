import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface DeliverySchedulerProps {
  onDateSelect: (date: Date) => void;
  selectedDate?: Date;
  children?: React.ReactNode;
}

export default function DeliveryScheduler({ onDateSelect, selectedDate, children }: DeliverySchedulerProps) {
  const [date, setDate] = useState<Date | undefined>(selectedDate);
  const [isOpen, setIsOpen] = useState(false);

  const handleDateSelect = (newDate: Date | undefined) => {
    if (newDate) {
      setDate(newDate);
      onDateSelect(newDate);
      setIsOpen(false);
    }
  };

  // Horários disponíveis para entrega
  const horariosDisponiveis = [
    "08:00 - 10:00",
    "10:00 - 12:00", 
    "13:00 - 15:00",
    "15:00 - 17:00",
    "17:00 - 19:00"
  ];

  // Desabilitar domingos e datas passadas
  const isDateDisabled = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today || date.getDay() === 0; // Domingo = 0
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" className="w-full">
            <CalendarDays className="w-4 h-4 mr-2" />
            {date ? format(date, "dd/MM/yyyy", { locale: ptBR }) : "Agendar Entrega"}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Agendar Data de Entrega</DialogTitle>
        </DialogHeader>
        
        <div className="grid gap-4">
          {/* Calendário */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Selecione a Data</CardTitle>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={date}
                onSelect={handleDateSelect}
                disabled={isDateDisabled}
                className="rounded-md border"
                locale={ptBR}
              />
            </CardContent>
          </Card>

          {/* Horários disponíveis */}
          {date && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center">
                  <Clock className="w-4 h-4 mr-2" />
                  Horários Disponíveis para {format(date, "dd/MM/yyyy", { locale: ptBR })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2">
                  {horariosDisponiveis.map((horario) => (
                    <Button
                      key={horario}
                      variant="outline"
                      size="sm"
                      className="text-xs"
                    >
                      {horario}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Informações de entrega */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-4">
              <div className="flex items-start space-x-2 text-sm">
                <MapPin className="w-4 h-4 mt-0.5 text-blue-600" />
                <div>
                  <p className="font-medium text-blue-900">Informações de Entrega</p>
                  <ul className="text-blue-700 mt-1 space-y-1 text-xs">
                    <li>• Entregamos de segunda a sábado</li>
                    <li>• Taxa de entrega: R$ 5,00</li>
                    <li>• Pedidos até 18h são entregues no dia seguinte</li>
                    <li>• Entregas gratuitas acima de R$ 50,00</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Data selecionada */}
          {date && (
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center space-x-2">
                <CalendarDays className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-green-900">
                  Entrega agendada para: {format(date, "dd/MM/yyyy", { locale: ptBR })}
                </span>
              </div>
              <Button size="sm" onClick={() => setIsOpen(false)}>
                Confirmar
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}