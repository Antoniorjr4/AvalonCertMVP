// src/components/ui/tabs.tsx
import * as React from "react"

interface TabsContextType {
  activeTab: string;
  setActiveTab: (value: string) => void;
}

const TabsContext = React.createContext<TabsContextType | undefined>(undefined);

interface TabsProps {
  defaultValue: string;
  value?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

interface TabsListProps {
  children: React.ReactNode;
  className?: string;
}

interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  children: React.ReactNode;
  className?: string;
}

interface TabsContentProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

export const Tabs = ({ defaultValue, value, onValueChange, children, className = "" }: TabsProps) => {
  const [activeTab, setActiveTab] = React.useState(value !== undefined ? value : defaultValue);
  
  // Efeito para sincronizar com o valor externo
  React.useEffect(() => {
    if (value !== undefined) {
      setActiveTab(value);
    }
  }, [value]);
  
  // Handler modificado para atualizar o estado e chamar o callback
  const handleTabChange = React.useCallback((tabValue: string) => {
    setActiveTab(tabValue);
    if (onValueChange) {
      onValueChange(tabValue);
    }
  }, [onValueChange]);

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab: handleTabChange }}>
      <div className={`w-full ${className}`}>
        {children}
      </div>
    </TabsContext.Provider>
  );
};

export const TabsList = ({ children, className = "" }: TabsListProps) => {
  return (
    <div className={`flex space-x-1 rounded-lg bg-muted p-1 ${className}`}>
      {children}
    </div>
  );
};

export const TabsTrigger = ({ 
  value, 
  children, 
  className = "", 
  ...props 
}: TabsTriggerProps) => {
  const context = React.useContext(TabsContext);
  if (!context) throw new Error('TabsTrigger must be used within Tabs');
  const { activeTab, setActiveTab } = context;

  // MODIFICAÇÃO: Manipulador de clique que impede a propagação e o comportamento padrão
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Previne que o evento se propague para formulários pai e evita recarregamentos
    e.preventDefault();
    e.stopPropagation();
    
    // Atualiza a tab ativa
    setActiveTab(value);
    
    // Se houver um manipulador de clique personalizado, chama ele também
    if (props.onClick) {
      props.onClick(e);
    }
  };

  return (
    <button
      className={`inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 
        ${activeTab === value ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'} 
        ${className}`}
      onClick={handleClick}
      type="button" // Garantir que é sempre tipo button, nunca submit
      {...props}
    >
      {children}
    </button>
  );
};

export const TabsContent = ({ 
  value, 
  children, 
  className = "" 
}: TabsContentProps) => {
  const context = React.useContext(TabsContext);
  if (!context) throw new Error('TabsContent must be used within Tabs');
  const { activeTab } = context;

  if (activeTab !== value) return null;

  return (
    <div 
      className={`mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${className}`}
      onClick={(e) => {
        // Impede propagação para formulários
        e.stopPropagation();
      }}
    >
      {children}
    </div>
  );
};