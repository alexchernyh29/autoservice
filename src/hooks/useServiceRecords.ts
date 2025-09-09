import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface ServiceRecord {
  id: string;
  client_id: string;
  vehicle_id: string;
  appointment_id?: string;
  service_date: string;
  service_type: string;
  description?: string;
  parts_used?: string[];
  labor_hours?: number;
  cost?: number;
  mileage_at_service?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export const useServiceRecords = (vehicleId?: string) => {
  return useQuery({
    queryKey: ['service_records', vehicleId],
    queryFn: async () => {
      let query = supabase
        .from('service_records')
        .select(`
          *,
          clients!inner(first_name, last_name),
          vehicles!inner(make, model, year, license_plate)
        `);
      
      if (vehicleId) {
        query = query.eq('vehicle_id', vehicleId);
      }
      
      const { data, error } = await query.order('service_date', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });
};

export const useCreateServiceRecord = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (record: Omit<ServiceRecord, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('service_records')
        .insert([record])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service_records'] });
      toast({
        title: "Запись об обслуживании добавлена",
        description: "Новая запись об обслуживании успешно добавлена",
      });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось добавить запись об обслуживании",
        variant: "destructive",
      });
    },
  });
};

export const useUpdateServiceRecord = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<ServiceRecord> & { id: string }) => {
      const { data, error } = await supabase
        .from('service_records')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service_records'] });
      toast({
        title: "Запись об обслуживании обновлена",
        description: "Запись об обслуживании успешно обновлена",
      });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось обновить запись об обслуживании",
        variant: "destructive",
      });
    },
  });
};

export const useDeleteServiceRecord = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('service_records')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service_records'] });
      toast({
        title: "Запись об обслуживании удалена",
        description: "Запись об обслуживании успешно удалена",
      });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось удалить запись об обслуживании",
        variant: "destructive",
      });
    },
  });
};