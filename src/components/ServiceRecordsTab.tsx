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
import { Plus, Calendar as CalendarIcon, Edit, Trash2, Wrench, Search, DollarSign } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useClients } from "@/hooks/useClients";
import { useVehicles } from "@/hooks/useVehicles";
import { useServiceRecords, useCreateServiceRecord, useUpdateServiceRecord, useDeleteServiceRecord, type ServiceRecord } from "@/hooks/useServiceRecords";
import { useForm } from "react-hook-form";

export const ServiceRecordsTab = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ServiceRecord | null>(null);
  const [serviceDate, setServiceDate] = useState<Date>(new Date());
  
  const { data: clients = [] } = useClients();
  const { data: vehicles = [] } = useVehicles();
  const { data: serviceRecords = [], isLoading } = useServiceRecords();
  const createServiceRecord = useCreateServiceRecord();
  const updateServiceRecord = useUpdateServiceRecord();
  const deleteServiceRecord = useDeleteServiceRecord();
  
  const { register, handleSubmit, reset, setValue, watch } = useForm<Omit<ServiceRecord, 'id' | 'created_at' | 'updated_at'>>();
  const selectedClientId = watch('client_id');

  const clientVehicles = vehicles.filter(v => v.client_id === selectedClientId);

  const filteredRecords = serviceRecords.filter(record => {
    const client = clients.find(c => c.id === record.client_id);
    const vehicle = vehicles.find(v => v.id === record.vehicle_id);
    const clientName = client ? `${client.first_name} ${client.last_name}` : '';
    const vehicleInfo = vehicle ? `${vehicle.make} ${vehicle.model}` : '';
    
    return clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
           vehicleInfo.toLowerCase().includes(searchTerm.toLowerCase()) ||
           record.service_type.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const onSubmit = async (data: Omit<ServiceRecord, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const recordData = {
        ...data,
        service_date: serviceDate.toISOString(),
        parts_used: data.parts_used ? data.parts_used.filter(part => part.trim() !== '') : [],
      };
      
      if (editingRecord) {
        await updateServiceRecord.mutateAsync({ id: editingRecord.id, ...recordData });
      } else {
        await createServiceRecord.mutateAsync(recordData);
      }
      setIsDialogOpen(false);
      reset();
      setEditingRecord(null);
      setServiceDate(new Date());
    } catch (error) {
      console.error('Error saving service record:', error);
    }
  };

  const handleEdit = (record: ServiceRecord) => {
    setEditingRecord(record);
    setValue('client_id', record.client_id);
    setValue('vehicle_id', record.vehicle_id);
    setValue('service_type', record.service_type);
    setValue('description', record.description || '');
    setValue('parts_used', record.parts_used || []);
    setValue('labor_hours', record.labor_hours || 0);
    setValue('cost', record.cost || 0);
    setValue('mileage_at_service', record.mileage_at_service || 0);
    setValue('notes', record.notes || '');
    setServiceDate(new Date(record.service_date));
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Вы уверены, что хотите удалить эту запись об обслуживании?')) {
      await deleteServiceRecord.mutateAsync(id);
    }
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    reset();
    setEditingRecord(null);
    setServiceDate(new Date());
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
    <Card>
      <CardHeader>
        <CardTitle>История технического обслуживания</CardTitle>
        <CardDescription>Записи о выполненных работах и обслуживании автомобилей</CardDescription>
        
        <div className="flex justify-between items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Поиск записей..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
            <DialogTrigger asChild>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Добавить запись
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingRecord ? 'Редактировать запись' : 'Добавить запись об обслуживании'}
                </DialogTitle>
                <DialogDescription>
                  Заполните информацию о выполненном обслуживании
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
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
                  </div>
                  
                  <div>
                    <Label>Дата обслуживания</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !serviceDate && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {serviceDate ? (
                            format(serviceDate, "PPP", { locale: ru })
                          ) : (
                            <span>Выберите дату</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={serviceDate}
                          onSelect={(date) => date && setServiceDate(date)}
                          initialFocus
                          className={cn("p-3 pointer-events-auto")}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  
                  <div>
                    <Label htmlFor="service_type">Тип обслуживания</Label>
                    <Input
                      id="service_type"
                      {...register('service_type', { required: true })}
                      placeholder="Замена масла, ТО-1, ремонт тормозов..."
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="description">Описание работ</Label>
                    <Textarea
                      id="description"
                      {...register('description')}
                      placeholder="Подробное описание выполненных работ..."
                      rows={3}
                    />
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="labor_hours">Трудозатраты (часы)</Label>
                      <Input
                        id="labor_hours"
                        type="number"
                        step="0.1"
                        {...register('labor_hours', { valueAsNumber: true })}
                        placeholder="2.5"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="cost">Стоимость (руб.)</Label>
                      <Input
                        id="cost"
                        type="number"
                        step="0.01"
                        {...register('cost', { valueAsNumber: true })}
                        placeholder="5000.00"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="mileage_at_service">Пробег (км)</Label>
                      <Input
                        id="mileage_at_service"
                        type="number"
                        {...register('mileage_at_service', { valueAsNumber: true })}
                        placeholder="50000"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="notes">Заметки</Label>
                    <Textarea
                      id="notes"
                      {...register('notes')}
                      placeholder="Дополнительные заметки, рекомендации..."
                      rows={2}
                    />
                  </div>
                </div>
                
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={handleDialogClose}>
                    Отмена
                  </Button>
                  <Button type="submit" disabled={createServiceRecord.isPending || updateServiceRecord.isPending}>
                    {editingRecord ? 'Сохранить' : 'Добавить'}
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
              <TableHead>Дата</TableHead>
              <TableHead>Клиент</TableHead>
              <TableHead>Автомобиль</TableHead>
              <TableHead>Тип работ</TableHead>
              <TableHead>Стоимость</TableHead>
              <TableHead>Пробег</TableHead>
              <TableHead className="text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredRecords.map((record) => (
              <TableRow key={record.id}>
                <TableCell>
                  {format(new Date(record.service_date), "dd.MM.yyyy", { locale: ru })}
                </TableCell>
                <TableCell>
                  {getClientName(record.client_id)}
                </TableCell>
                <TableCell>
                  {getVehicleInfo(record.vehicle_id)}
                </TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">{record.service_type}</div>
                    {record.description && (
                      <div className="text-sm text-muted-foreground truncate max-w-xs">
                        {record.description}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {record.cost && (
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-3 h-3" />
                      {record.cost.toLocaleString()} ₽
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  {record.mileage_at_service && (
                    <span>{record.mileage_at_service.toLocaleString()} км</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(record)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(record.id)}
                      disabled={deleteServiceRecord.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        
        {filteredRecords.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            {searchTerm ? 'Записи не найдены' : 'Нет записей об обслуживании'}
          </div>
        )}
      </CardContent>
    </Card>
  );
};