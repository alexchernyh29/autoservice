import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Car, Calendar, Wrench } from "lucide-react";
import { ClientsTab } from "@/components/ClientsTab";
import { VehiclesTab } from "@/components/VehiclesTab";
import { AppointmentsTab } from "@/components/AppointmentsTab";
import { ServiceRecordsTab } from "@/components/ServiceRecordsTab";

const Index = () => {
  const [activeTab, setActiveTab] = useState("clients");

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="container mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Трекер клиентов автосервиса
          </h1>
          <p className="text-muted-foreground">
            Управление клиентами, автомобилями, записями и историей обслуживания
          </p>
        </header>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="clients" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Клиенты
            </TabsTrigger>
            <TabsTrigger value="vehicles" className="flex items-center gap-2">
              <Car className="w-4 h-4" />
              Автомобили
            </TabsTrigger>
            <TabsTrigger value="appointments" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Записи
            </TabsTrigger>
            <TabsTrigger value="service-records" className="flex items-center gap-2">
              <Wrench className="w-4 h-4" />
              История ТО
            </TabsTrigger>
          </TabsList>

          <TabsContent value="clients" className="mt-6">
            <ClientsTab />
          </TabsContent>

          <TabsContent value="vehicles" className="mt-6">
            <VehiclesTab />
          </TabsContent>

          <TabsContent value="appointments" className="mt-6">
            <AppointmentsTab />
          </TabsContent>

          <TabsContent value="service-records" className="mt-6">
            <ServiceRecordsTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;
