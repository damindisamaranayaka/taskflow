'use client';

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { tasksApi } from '@/lib/api';
import type { TaskFilters, TaskInput, TaskStatus } from '@/types/task';

export function useTasks(filters: TaskFilters) {
  return useQuery({
    queryKey: ['tasks', filters],
    queryFn: () => tasksApi.list(filters),
    placeholderData: keepPreviousData,
  });
}

export function useTask(id: string) {
  return useQuery({
    queryKey: ['task', id],
    queryFn: () => tasksApi.get(id),
  });
}

function useTaskMutation<TVars, TResult>(
  fn: (vars: TVars) => Promise<TResult>,
  successMessage: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['task'] });
      toast.success(successMessage);
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export const useCreateTask = () =>
  useTaskMutation((input: TaskInput) => tasksApi.create(input), 'Task created');

export const useUpdateTask = () =>
  useTaskMutation(
    (v: { id: string; input: Partial<TaskInput> }) =>
      tasksApi.update(v.id, v.input),
    'Task updated',
  );

export const useUpdateTaskStatus = () =>
  useTaskMutation(
    (v: { id: string; status: TaskStatus }) =>
      tasksApi.updateStatus(v.id, v.status),
    'Status updated',
  );

export const useDeleteTask = () =>
  useTaskMutation((id: string) => tasksApi.remove(id), 'Task deleted');