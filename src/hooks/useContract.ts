// src/hooks/useContract.ts
import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { ContractManager } from '@/lib/blockchain/contract-manager';

interface ContractState {
  isConnected: boolean;
  account: string | null;
  contractManager: ContractManager | null;
  provider: ethers.providers.Web3Provider | null;
  signer: ethers.Signer | null;
  tokenBalance: string;
  certificateCost: string;
}

export function useContract() {
  const [state, setState] = useState<ContractState>({
    isConnected: false,
    account: null,
    contractManager: null,
    provider: null,
    signer: null,
    tokenBalance: '0',
    certificateCost: '0'
  });

  useEffect(() => {
    const checkConnection = async () => {
      if (typeof window !== 'undefined' && window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          if (accounts?.length > 0) {
            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const signer = provider.getSigner();
            const contractManager = new ContractManager(provider, signer);

            const [tokenBalance, certificateCost] = await Promise.all([
              contractManager.getTokenBalance(),
              contractManager.getCertificateCost()
            ]);

            setState({
              isConnected: true,
              account: accounts[0],
              contractManager,
              provider,
              signer,
              tokenBalance,
              certificateCost
            });
          }
        } catch (error) {
          console.error('Erro ao verificar conexão existente:', error);
        }
      }
    };

    checkConnection();
  }, []);

  const connectWallet = async () => {
    if (typeof window !== 'undefined' && window.ethereum) {
      try {
        // Primeiro, solicita a mudança para a rede Polygon
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x89' }] // ChainId da Polygon Mainnet
          });
        } catch (switchError: any) {
          // Se a rede não estiver adicionada, adiciona
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [{
                chainId: '0x89',
                chainName: 'Polygon Mainnet',
                nativeCurrency: {
                  name: 'MATIC',
                  symbol: 'MATIC',
                  decimals: 18
                },
                rpcUrls: ['https://polygon-rpc.com'],
                blockExplorerUrls: ['https://polygonscan.com']
              }]
            });
          } else {
            throw switchError;
          }
        }

        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts'
        });

        if (accounts?.length > 0) {
          const provider = new ethers.providers.Web3Provider(window.ethereum);
          const signer = provider.getSigner();
          const contractManager = new ContractManager(provider, signer);

          const [tokenBalance, certificateCost] = await Promise.all([
            contractManager.getTokenBalance(),
            contractManager.getCertificateCost()
          ]);

          setState({
            isConnected: true,
            account: accounts[0],
            contractManager,
            provider,
            signer,
            tokenBalance,
            certificateCost
          });

          return true;
        }
        return false;
      } catch (error) {
        console.error('Erro ao conectar carteira:', error);
        return false;
      }
    } else {
      alert('Por favor, instale a MetaMask!');
      return false;
    }
  };

  const updateBalances = async () => {
    if (state.contractManager) {
      try {
        const tokenBalance = await state.contractManager.getTokenBalance();
        setState(prev => ({ ...prev, tokenBalance }));
      } catch (error) {
        console.error('Erro ao atualizar saldos:', error);
      }
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      const handleAccountsChanged = async (accounts: string[]) => {
        if (!accounts?.length) {
          setState({
            isConnected: false,
            account: null,
            contractManager: null,
            provider: null,
            signer: null,
            tokenBalance: '0',
            certificateCost: '0'
          });
        } else {
          await connectWallet();
        }
      };

      const handleChainChanged = () => {
        window.location.reload();
      };

      const handleDisconnect = () => {
        setState({
          isConnected: false,
          account: null,
          contractManager: null,
          provider: null,
          signer: null,
          tokenBalance: '0',
          certificateCost: '0'
        });
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
      window.ethereum.on('disconnect', handleDisconnect);

      const interval = setInterval(updateBalances, 30000);

      return () => {
        if (window.ethereum) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
          window.ethereum.removeListener('chainChanged', handleChainChanged);
          window.ethereum.removeListener('disconnect', handleDisconnect);
        }
        clearInterval(interval);
      };
    }
  }, [state.contractManager]);

  return {
    ...state,
    connectWallet,
    updateBalances
  };
}