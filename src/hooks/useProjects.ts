import { useQuery } from "@tanstack/react-query";

async function getProjects() {
  console.log("Fetching projects...");
  const response = await fetch("/api/projects");
  console.log("Response status:", response.status);
  
  if (!response.ok) {
    const error = await response.text();
    console.error("Error fetching projects:", error);
    throw new Error("Failed to fetch projects");
  }
  
  const data = await response.json();
  console.log("Projects data:", data);
  return data;
}

export function useProjects() {
  return useQuery({
    queryKey: ["projects"],
    queryFn: getProjects,
  });
} 