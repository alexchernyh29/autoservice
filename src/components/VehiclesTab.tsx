import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, Edit, Trash2, Car } from "lucide-react";
import { useClients } from "@/hooks/useClients";
import { useVehicles, useCreateVehicle, useUpdateVehicle, useDeleteVehicle, type Vehicle } from "@/hooks/useVehicles";
import { useForm } from "react-hook-form";

export const VehiclesTab = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  
  const { data: clients = [] } = useClients();
  const { data: vehicles = [], isLoading } = useVehicles();
  const createVehicle = useCreateVehicle();
  const updateVehicle = useUpdateVehicle();
  const deleteVehicle = useDeleteVehicle();
  
  const { register, handleSubmit, reset, setValue, watch } = useForm<Omit<Vehicle, 'id' | 'created_at' | 'updated_at'>>();
  const selectedClientId = watch('client_id');

  const filteredVehicles = vehicles.filter(vehicle => {
    const client = clients.find(c => c.id === vehicle.client_id);
    const clientName = client ? `${client.first_name} ${client.last_name}` : '';
    const vehicleInfo = `${vehicle.make} ${vehicle.model} ${vehicle.year}`;
    
    return vehicleInfo.toLowerCase().includes(searchTerm.toLowerCase()) ||
           clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
           vehicle.license_plate?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const onSubmit = async (data: Omit<Vehicle, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      if (editingVehicle) {
        await updateVehicle.mutateAsync({ id: editingVehicle.id, ...data });
      } else {
        await createVehicle.mutateAsync(data);
      }
      setIsDialogOpen(false);
      reset();
      setEditingVehicle(null);
    } catch (error) {
      console.error('Error saving vehicle:', error);
    }
  };

  const handleEdit = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setValue('client_id', vehicle.client_id);
    setValue('make', vehicle.make);
    setValue('model', vehicle.model);
    setValue('year', vehicle.year);
    setValue('vin', vehicle.vin || '');
    setValue('license_plate', vehicle.license_plate || '');
    setValue('mileage', vehicle.mileage);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Вы уверены, что хотите удалить этот автомобиль?')) {
      await deleteVehicle.mutateAsync(id);
    }
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    reset();
    setEditingVehicle(null);
  };

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    return client ? `${client.first_name} ${client.last_name}` : 'Неизвестный клиент';
  };

  if (isLoading) {
    return <div>Загрузка...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Автомобили</CardTitle>
        <CardDescription>Управление автомобилями клиентов</CardDescription>
        
        <div className="flex justify-between items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Поиск автомобилей..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
            <DialogTrigger asChild>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Добавить автомобиль
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingVehicle ? 'Редактировать автомобиль' : 'Добавить новый автомобиль'}
                </DialogTitle>
                <DialogDescription>
                  Введите информацию об автомобиле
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
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="make">Марка</Label>
                      <Input
                        id="make"
                        {...register('make', { required: true })}
                        placeholder="Toyota"
                      />
                    </div>
                    <div>
                      <Label htmlFor="model">Модель</Label>
                      <Input
                        id="model"
                        {...register('model', { required: true })}
                        placeholder="Camry"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="year">Год выпуска</Label>
                      <Input
                        id="year"
                        type="number"
                        {...register('year', { required: true, valueAsNumber: true })}
                        placeholder="2020"
                        min="1900"
                        max={new Date().getFullYear() + 1}
                      />
                    </div>
                    <div>
                      <Label htmlFor="mileage">Пробег (км)</Label>
                      <Input
                        id="mileage"
                        type="number"
                        {...register('mileage', { valueAsNumber: true })}
                        placeholder="50000"
                        min="0"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="license_plate">Номерной знак</Label>
                    <Input
                      id="license_plate"
                      {...register('license_plate')}
                      placeholder="А123БВ123"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="vin">VIN номер</Label>
                    <Input
                      id="vin"
                      {...register('vin')}
                      placeholder="1HGBH41JXMN109186"
                    />
                  </div>
                </div>
                
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={handleDialogClose}>
                    Отмена
                  </Button>
                  <Button type="submit" disabled={createVehicle.isPending || updateVehicle.isPending}>
                    {editingVehicle ? 'Сохранить' : 'Добавить'}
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
              <TableHead>Автомобиль</TableHead>
              <TableHead>Владелец</TableHead>
              <TableHead>Номер / VIN</TableHead>
              <TableHead>Пробег</TableHead>
              <TableHead className="text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredVehicles.map((vehicle) => (
              <TableRow key={vehicle.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <Car className="w-4 h-4" />
                    <div>
                      <div>{vehicle.make} {vehicle.model}</div>
                      <div className="text-sm text-muted-foreground">{vehicle.year} год</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  {getClientName(vehicle.client_id)}
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    {vehicle.license_plate && (
                      <div className="text-sm">{vehicle.license_plate}</div>
                    )}
                    {vehicle.vin && (
                      <div className="text-xs text-muted-foreground font-mono">
                        VIN: {vehicle.vin}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {vehicle.mileage.toLocaleString()} км
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(vehicle)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(vehicle.id)}
                      disabled={deleteVehicle.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        
        {filteredVehicles.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            {searchTerm ? 'Автомобили не найдены' : 'Нет автомобилей'}
          </div>
        )}
      </CardContent>
    </Card>
  );
};