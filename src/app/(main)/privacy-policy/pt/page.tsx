import { Languages } from "lucide-react";
import Link from "next/link";
import React from "react";

const Privacy = () => {
	return (
		<div className='px-3 py-24 md:px-12'>
			<div className='flex justify-between'>
				<h1 className='text-3xl'>
					<strong>Política de Privacidade do AvalonCert</strong>
				</h1>
				<Link
					href='/privacy-policy/en'
					className='underline max-h-max bg-neutral-800/80 px-3 py-1 rounded-md backdrop-blur-3xl'>
					<div className='flex gap-1 items-center cursor-pointer'>
						<Languages className='size-4' /> en
					</div>
				</Link>
			</div>
			<p className='text-secondary text-sm mb-3'>
				Última atualização: 18/02/2025
			</p>
			<h2 className='text-2xl'>
				<strong>Introdução</strong>
			</h2>
			<p className='text-secondary mb-3'>
				Bem-vindo à AvalonCert – sua plataforma de certificação digital
				descentralizada que utiliza tecnologia blockchain para autenticar e
				registrar documentos. Esta Política de Privacidade descreve como
				coletamos, usamos, armazenamos e protegemos as informações dos usuários.
				Ao acessar e utilizar nossos serviços, você concorda com as práticas
				descritas neste documento.
			</p>
			<h2 className='text-2xl'>
				<strong> Dados Coletados</strong>
			</h2>
			<p className='font-semibold text-lg  my-2'>
				a) Dados de Cadastro e Autenticação
			</p>
			<ul>
				<li>
					<p className='text-md font-semibold'>Informações Pessoais:</p>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Nome, e-mail, foto de perfil e outras informações fornecidas
							durante o cadastro.{" "}
						</li>
					</ul>
				</li>
				<li>
					<p className='text-md font-semibold'>Login Social:</p>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Dados obtidos via redes sociais (LinkedIn, Facebook, etc.)
							conforme as permissões concedidas.{" "}
						</li>
					</ul>
				</li>
				<li>
					<p className='text-md font-semibold'>Redundância de Acesso:</p>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Para acessar o dashboard e realizar transações, o usuário deve
							efetuar o login{" "}
							<strong>
								via e-mail ou redes sociais e, em seguida, conectar sua carteira
								digital
							</strong>
							. Essa redundância é necessária para garantir a segurança e a
							integridade das operações na plataforma.{" "}
						</li>
					</ul>
				</li>
				<li>
					<p className='text-md font-semibold'>Dados da Carteira:</p>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Utilizamos <strong>somente o endereço da carteira</strong> do
							usuário para realizar transações na plataforma.{" "}
							<strong>
								Ressaltamos que as chaves secretas nunca serão solicitadas
							</strong>
							, pois a segurança de sua carteira é de sua exclusiva
							responsabilidade.
						</li>
					</ul>
				</li>
			</ul>
			<h3 className='font-semibold text-lg  my-2'>
				<>b) Dados de Transações e Certificações</>
			</h3>
			<ul>
				<li>
					<p className='text-md font-semibold'>Dados de Certificação:</p>
					<p className='mb-2'>
						Ao realizar uma certificação, coletamos informações como:
					</p>{" "}
					<ul className='space-y-2'>
						<li className='text-secondary'>
							<strong className='text-white'>
								Nome da instituição/empresa:
							</strong>
							<br /> Registrada na blockchain com o endereço (capturado da
							carteira conectada em formato reduzido, ex.:{" "}
							<code>0x12345...6789</code>). Este dado é imutável e não pode ser
							alterado, aparecendo sempre junto ao nome da instituição/empresa.{" "}
						</li>
						<li className='text-secondary'>
							<strong className='text-white'>
								Nome do aluno/funcionário/paciente/documento:
							</strong>{" "}
							<br />
							Este dado, proveniente do campo “category” nos metadados, não
							poderá ser alterado.{" "}
						</li>
						<li className='text-secondary'>
							<strong className='text-white'>
								ID/Matrícula/Registro do funcionário/Nº do documento:
							</strong>{" "}
							<br />
							Extraído do campo “alphanumericId” e, assim como os demais, é
							imutável.{" "}
						</li>
						<li>
							<strong>Nome do curso/treinamento/certificação.</strong>{" "}
						</li>
						<li>
							<strong>Data de conclusão.</strong>{" "}
						</li>
						<li>
							<strong>Assinatura digital.</strong>{" "}
						</li>
						<li>
							<strong>Texto adicional.</strong>{" "}
						</li>
						<li className='text-secondary'>
							<strong className='text-white'>Localização do QR Code:</strong>
							<br /> O local onde ficará o QR Code personalizado com o logo
							(selo) da AvalonCert e o Numeric ID exibido abaixo.{" "}
						</li>
					</ul>
				</li>
				<li className='mt-2'>
					<em>Observação:</em> Nos metadados, os campos obrigatórios incluem:{" "}
					<ul className='my-2'>
						<li>
							<code>alphanumericId</code> (e.g., &quot;CERT2025001&quot;),{" "}
						</li>
						<li>
							<code>certificateType</code> (ex.: &quot;Graduação&quot;,
							&quot;Declaração&quot;, &quot;Laudo&quot;, etc.),{" "}
						</li>
						<li>
							<code>category</code> (ex.: &quot;João da Silva&quot;,
							&quot;Auditoria&quot;, &quot;Resultado&quot;, etc.),{" "}
						</li>
						<li>
							<code>additionalData</code> (dados extras).{" "}
						</li>
					</ul>
				</li>
				<li className='text-secondary mb-2'>
					<strong className='text-white'>Imutabilidade dos Dados:</strong>{" "}
					<ul>
						<li>
							Ressaltamos que{" "}
							<strong>
								os dados enviados para a blockchain são imutáveis e indeléveis
							</strong>
							,garantindo a integridade e a autenticidade dos certificados
							emitidos.{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>Logs de Transação:</strong>{" "}
					<ul>
						<li>
							<p className='text-secondary mb-2'>
								Registramos logs das transações, diferenciando entre:{" "}
							</p>
							<ul>
								<li className='mb-2 text-secondary'>
									<strong className='text-white'>Log Unitário:</strong> <br />{" "}
									Para certificações individuais.{" "}
								</li>
								<li className='mb-2 text-secondary'>
									<strong className='text-white'>Log em Massa:</strong> <br />{" "}
									Para múltiplas certificações emitidas simultaneamente.{" "}
								</li>
							</ul>
						</li>
					</ul>
				</li>
				<li className='text-secondary mb-2'>
					<strong className='text-white'>
						Compartilhamento de Certificados:
					</strong>{" "}
					<ul>
						<li>
							Nossa plataforma dispõe de um botão de compartilhamento que
							permite aos usuários divulgar os certificados emitidos por meio de
							redes sociais, como LinkedIn e Facebook.
						</li>
					</ul>
				</li>
			</ul>
			<h3 className='font-semibold text-lg my-2'>
				<>c) Dados de Uso e Navegação</>
			</h3>
			<ul>
				<li className='text-secondary mb-2'>
					<strong className='text-white'>
						Cookies e Tecnologias de Rastreamento:
					</strong>{" "}
					<ul>
						<li>
							Coletamos informações sobre a navegação e interação com a
							plataforma (como endereço IP, tipo de navegador, dispositivo
							utilizado, etc.) para melhorar a experiência do usuário e realizar
							análises internas.
						</li>
					</ul>
				</li>
			</ul>
			<h3 className='font-semibold text-lg my-2'>
				<>d) Dados de Terceiros</>
			</h3>
			<ul className='mb-2'>
				<li>
					<strong>Mistral AI:</strong>{" "}
					<ul>
						<li className='text-secondary'>
							Utilizamos a Mistral AI para auxiliar na emissão dos certificados
							e para a verificação de padrões fraudulentos. A Mistral AI orienta
							o usuário sobre a inserção de dados sensíveis, garantindo que
							informações confidenciais sejam tratadas com a devida cautela
						</li>
					</ul>
				</li>
			</ul>
			<h2 className='text-2xl mb-3'>
				<strong>Uso dos Dados</strong>
			</h2>
			<ul>
				<li>
					<strong>Autenticação e Acesso:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Os dados de cadastro e a conexão com a carteira garantem o acesso
							seguro ao dashboard e permitem a realização de transações.{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>Emissão e Verificação de Certificados:</strong>{" "}
					<ul className='mb-2'>
						<li className='text-secondary'>
							Os dados coletados durante o processo de certificação são
							utilizados para registrar, autenticar e validar os certificados na
							blockchain (com deploy determinístico em redes como Base, ETH,
							Polygon, BSC e Arbitrum).{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>Tokenomics e Transações:</strong>{" "}
					<ul className='text-secondary mb-2'>
						<li>
							Cada certificação ou transação na plataforma custa{" "}
							<strong>10 AUTHAX tokens</strong>, sendo que:{" "}
							<ul>
								<li>
									<strong>75% dos tokens são queimados,</strong>{" "}
								</li>
								<li>
									<strong>25% vão para o tesouro,</strong>{" "}
								</li>
								<li>
									<strong>5% destinam-se ao contrato de stake.</strong>{" "}
								</li>
							</ul>
						</li>
					</ul>
				</li>
				<li>
					<strong>Análise e Melhoria de Serviços:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Utilizamos os dados de uso e os logs de transação para análises em
							tempo real, visando aprimorar os serviços, melhorar a experiência
							do usuário e reforçar a segurança.{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>Fraud Prevention:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							A Mistral AI processa os dados para identificar padrões suspeitos
							e prevenir atividades fraudulentas.{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>Compartilhamento em Redes Sociais:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							O usuário pode optar por compartilhar os certificados emitidos
							através das integrações com LinkedIn e Facebook, utilizando a
							funcionalidade de compartilhamento disponibilizada na plataforma.
						</li>
					</ul>
				</li>
			</ul>
			<h2 className='text-2xl mb-3'>
				<strong>Armazenamento e Segurança dos Dados</strong>
			</h2>
			<ul>
				<li>
					<strong>Armazenamento:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Suas informações são armazenadas em servidores seguros e, quando
							aplicável, registradas na blockchain. Os dados na blockchain
							permanecem <strong>imutáveis e indeléveis</strong>.{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>Medidas de Segurança:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Adotamos criptografia, backups regulares, protocolos de segurança
							atualizados e controles de acesso rigorosos para proteger suas
							informações contra acesso não autorizado, divulgação ou alteração.{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>Retenção de Dados:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Os dados serão mantidos pelo período necessário para atingir os
							objetivos desta política, em conformidade com os requisitos legais
							aplicáveis.
						</li>
					</ul>
				</li>
			</ul>
			<h2 className='text-2xl mb-3'>
				<strong>Compartilhamento e Transferência de Dados</strong>
			</h2>
			<ul>
				<li>
					<strong>Com Terceiros e Parceiros:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Compartilhamos informações com parceiros confiáveis, como a
							Mistral AI, estritamente para a prevenção de fraudes e análise de
							segurança.{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>Obrigação Legal:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Poderemos divulgar dados pessoais se exigido por lei ou em
							resposta a processos legais, investigações governamentais ou para
							proteger os direitos e a segurança do AvalonCert e de terceiros.{" "}
						</li>
					</ul>
				</li>
				<li>
					<strong>Transferência Internacional:</strong>{" "}
					<ul>
						<li className='text-secondary mb-2'>
							Em alguns casos, os dados poderão ser transferidos para servidores
							fora do seu país, sempre obedecendo as normas internacionais de
							proteção de dados (como LGPD e GDPR).
						</li>
					</ul>
				</li>
			</ul>
			<h2 className='text-2xl mb-3'>
				<strong>Direitos dos Usuários</strong>
			</h2>
			<p className='mb-3'>
				Você possui os seguintes direitos em relação aos seus dados:
			</p>
			<ul className='space-y-2'>
				<li className='text-secondary'>
					<strong className='text-white'>Acesso:</strong> R Solicitar uma cópia
					das informações pessoais que possuímos.{" "}
				</li>
				<li className='text-secondary'>
					<strong className='text-white'>Correção:</strong> Atualizar ou
					corrigir informações imprecisas ou incompletas.{" "}
				</li>
				<li className='text-secondary'>
					<strong className='text-white'>Exclusão:</strong> Solicitar a exclusão
					dos seus dados pessoais, salvo quando houver obrigações legais para
					sua retenção.{" "}
				</li>
				<li className='text-secondary'>
					<strong className='text-white'>Portabilidade:</strong> Solicitar a
					transferência dos seus dados para outra plataforma ou serviço.{" "}
				</li>
				<li className='text-secondary'>
					<strong className='text-white'>Revogação do Consentimento:</strong>{" "}
					Retirar o consentimento para o processamento dos seus dados a qualquer
					momento, sem comprometer a legalidade das operações anteriores.
				</li>
			</ul>
			<p className='text-secondary mb-3'>
				Para exercer esses direitos, entre em contato conosco através dos canais
				indicados na seção de Contato.
			</p>
			<h2 className='text-2xl mb-3'>
				<strong>Cookies e Tecnologias de Rastreamento</strong>
			</h2>
			<p className='mb-2'>Utilizamos cookies e tecnologias similares para:</p>
			<ul className='text-secondary space-y-3'>
				<li>
					<strong className='text-white'>
						Melhorar a Experiência do Usuário:
					</strong>{" "}
					rmazenar preferências e personalizar a navegação.{" "}
				</li>
				<li>
					<strong className='text-white'>Análise de Uso:</strong> Coletar dados
					que ajudam a entender como os usuários interagem com a plataforma.{" "}
				</li>
				<li>
					<strong className='text-white'>Publicidade e Parcerias:</strong> Em
					alguns casos, para fornecer conteúdo e anúncios personalizados.
				</li>
			</ul>
			<p className='text-secondary my-2'>
				Você pode gerenciar suas preferências de cookies através das
				configurações do seu navegador.
			</p>
			<h2 className='text-2xl mb-3'>
				<strong>Alterações nesta Política</strong>
			</h2>
			<p className='text-secondary mb-2'>
				Podemos atualizar esta Política de Privacidade periodicamente para
				refletir mudanças em nossas práticas ou em conformidade com a
				legislação. Alterações significativas serão comunicadas aos usuários por
				meio de avisos na plataforma ou por e-mail.
			</p>
			<h2 className='text-2xl mb-3'>
				<strong>Contato</strong>
			</h2>
			<p className='text-secondary'>
				Se você tiver dúvidas, solicitações ou desejar exercer seus direitos
				relacionados aos seus dados pessoais, entre em contato conosco:
			</p>
			<ul className='mb-3'>
				<li>
					<strong>Email:</strong>{" "}
					<a
						href='mailto:support@avaloncert.org'
						className='underline text-secondary'>
						support@avaloncert.org
					</a>{" "}
				</li>
				<li>
					<strong>Outros Canais:</strong> Telegram -{" "}
					<a
						href='https://t.me/avaloncert'
						target='_blank'
						className='underline text-secondary'>
						@AvalonCert
					</a>
				</li>
			</ul>
			<hr />
			<p className='mt-2 text-secondary font-medium'>
				Esta Política de Privacidade foi elaborada para oferecer total
				transparência quanto ao tratamento de seus dados, reforçando nosso
				compromisso com a segurança, a integridade e a privacidade de todas as
				informações dos usuários. Se houver alguma dúvida ou necessidade de
				esclarecimento, não hesite em nos contatar.
			</p>
		</div>
	);
};

export default Privacy;
