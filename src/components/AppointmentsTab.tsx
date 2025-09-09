import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Plus, Calendar as CalendarIcon, Edit, Trash2, Clock } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useClients } from "@/hooks/useClients";
import { useVehicles } from "@/hooks/useVehicles";
import { useAppointments, useCreateAppointment, useUpdateAppointment, useDeleteAppointment, type Appointment } from "@/hooks/useAppointments";
import { useForm } from "react-hook-form";

export const AppointmentsTab = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [appointmentDate, setAppointmentDate] = useState<Date>();
  
  const { data: clients = [] } = useClients();
  const { data: vehicles = [] } = useVehicles();
  const { data: appointments = [], isLoading } = useAppointments(selectedDate.toISOString().split('T')[0]);
  const createAppointment = useCreateAppointment();
  const updateAppointment = useUpdateAppointment();
  const deleteAppointment = useDeleteAppointment();
  
  const { register, handleSubmit, reset, setValue, watch } = useForm<Omit<Appointment, 'id' | 'created_at' | 'updated_at'>>();
  const selectedClientId = watch('client_id');

  const clientVehicles = vehicles.filter(v => v.client_id === selectedClientId);

  const onSubmit = async (data: Omit<Appointment, 'id' | 'created_at' | 'updated_at'>) => {
    if (!appointmentDate) return;
    
    try {
      const appointmentData = {
        ...data,
        appointment_date: appointmentDate.toISOString(),
      };
      
      if (editingAppointment) {
        await updateAppointment.mutateAsync({ id: editingAppointment.id, ...appointmentData });
      } else {
        await createAppointment.mutateAsync(appointmentData);
      }
      setIsDialogOpen(false);
      reset();
      setEditingAppointment(null);
      setAppointmentDate(undefined);
    } catch (error) {
      console.error('Error saving appointment:', error);
    }
  };

  const handleEdit = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    setValue('client_id', appointment.client_id);
    setValue('vehicle_id', appointment.vehicle_id);
    setValue('service_type', appointment.service_type);
    setValue('description', appointment.description || '');
    setValue('status', appointment.status);
    setAppointmentDate(new Date(appointment.appointment_date));
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Вы уверены, что хотите удалить эту запись?')) {
      await deleteAppointment.mutateAsync(id);
    }
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    reset();
    setEditingAppointment(null);
    setAppointmentDate(undefined);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      scheduled: { label: 'Запланировано', variant: 'default' as const },
      in_progress: { label: 'В работе', variant: 'secondary' as const },
      completed: { label: 'Завершено', variant: 'default' as const },
      cancelled: { label: 'Отменено', variant: 'destructive' as const },
    };
    
    const config = statusConfig[status as keyof typeof statusConfig];
    return <Badge variant={config?.variant || 'default'}>{config?.label || status}</Badge>;
  };

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    return client ? `${client.first_name} ${client.last_name}` : 'Неизвестный клиент';
  };

  const getVehicleInfo = (vehicleId: string) => {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    return vehicle ? `${vehicle.make} ${vehicle.model} (${vehicle.year})` : 'Неизвестный автомобиль';
  };

  if (isLoading) {
    return <div>Загрузка...</div>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle className="text-lg">Календарь</CardTitle>
        </CardHeader>
        <CardContent>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(date) => date && setSelectedDate(date)}
            className="rounded-md border"
          />
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Записи на {format(selectedDate, "d MMMM yyyy", { locale: ru })}</CardTitle>
          <CardDescription>Управление записями клиентов на обслуживание</CardDescription>
          
          <div className="flex justify-end">
            <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
              <DialogTrigger asChild>
                <Button onClick={() => setIsDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Новая запись
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingAppointment ? 'Редактировать запись' : 'Создать новую запись'}
                  </DialogTitle>
                  <DialogDescription>
                    Заполните информацию о записи на обслуживание
                  </DialogDescription>
                </DialogHeader>
                
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="grid gap-4 py-4">
                    <div>
                      <Label htmlFor="client_id">Клиент</Label>
                      <Select value={selectedClientId} onValueChange={(value) => setValue('client_id', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Выберите клиента" />
                        </SelectTrigger>
                        <SelectContent>
                          {clients.map((client) => (
                            <SelectItem key={client.id} value={client.id}>
                              {client.first_name} {client.last_name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="vehicle_id">Автомобиль</Label>
                      <Select value={watch('vehicle_id')} onValueChange={(value) => setValue('vehicle_id', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Выберите автомобиль" />
                        </SelectTrigger>
                        <SelectContent>
                          {clientVehicles.map((vehicle) => (
                            <SelectItem key={vehicle.id} value={vehicle.id}>
                              {vehicle.make} {vehicle.model} ({vehicle.year})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label>Дата и время</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !appointmentDate && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {appointmentDate ? (
                              format(appointmentDate, "PPP p", { locale: ru })
                            ) : (
                              <span>Выберите дату и время</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={appointmentDate}
                            onSelect={setAppointmentDate}
                            initialFocus
                            className={cn("p-3 pointer-events-auto")}
                          />
                          <div className="p-3 border-t">
                            <Input
                              type="time"
                              onChange={(e) => {
                                if (appointmentDate && e.target.value) {
                                  const [hours, minutes] = e.target.value.split(':');
                                  const newDate = new Date(appointmentDate);
                                  newDate.setHours(parseInt(hours), parseInt(minutes));
                                  setAppointmentDate(newDate);
                                }
                              }}
                            />
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                    
                    <div>
                      <Label htmlFor="service_type">Тип обслуживания</Label>
                      <Input
                        id="service_type"
                        {...register('service_type', { required: true })}
                        placeholder="Техническое обслуживание, ремонт, диагностика..."
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="status">Статус</Label>
                      <Select value={watch('status')} onValueChange={(value) => setValue('status', value as Appointment['status'])}>
                        <SelectTrigger>
                          <SelectValue placeholder="Выберите статус" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="scheduled">Запланировано</SelectItem>
                          <SelectItem value="in_progress">В работе</SelectItem>
                          <SelectItem value="completed">Завершено</SelectItem>
                          <SelectItem value="cancelled">Отменено</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="description">Описание</Label>
                      <Textarea
                        id="description"
                        {...register('description')}
                        placeholder="Дополнительная информация о записи..."
                        rows={3}
                      />
                    </div>
                  </div>
                  
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={handleDialogClose}>
                      Отмена
                    </Button>
                    <Button type="submit" disabled={createAppointment.isPending || updateAppointment.isPending}>
                      {editingAppointment ? 'Сохранить' : 'Создать'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Время</TableHead>
                <TableHead>Клиент</TableHead>
                <TableHead>Автомобиль</TableHead>
                <TableHead>Тип обслуживания</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead className="text-right">Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {appointments.map((appointment) => (
                <TableRow key={appointment.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {format(new Date(appointment.appointment_date), "HH:mm")}
                    </div>
                  </TableCell>
                  <TableCell>
                    {getClientName(appointment.client_id)}
                  </TableCell>
                  <TableCell>
                    {getVehicleInfo(appointment.vehicle_id)}
                  </TableCell>
                  <TableCell>{appointment.service_type}</TableCell>
                  <TableCell>
                    {getStatusBadge(appointment.status)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(appointment)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(appointment.id)}
                        disabled={deleteAppointment.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          {appointments.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              На выбранную дату записей нет
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};