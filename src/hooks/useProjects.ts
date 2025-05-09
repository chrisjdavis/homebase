import { useQuery } from "@tanstack/react-query";

async function getProjects() {
  const response = await fetch("/api/projects");
  
  if (!response.ok) {
    const _error = await response.text();
    throw new Error("Failed to fetch projects");
  }
  
  const data = await response.json();
  return data;
}

export function useProjects() {
  return useQuery({
    queryKey: ["projects"],
    queryFn: getProjects,
  });
} 